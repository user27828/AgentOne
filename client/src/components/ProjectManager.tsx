/**
 * Project manager for combined project/file manager component
 */
import React, { useState, useEffect } from "react";
import { get, size, toInteger } from "lodash";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Radio,
  RadioGroup,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalFireDepartment as DestroyIcon,
} from "@mui/icons-material";
import { serverUrl } from "./ProjectFileManager";
import { fetchJson } from "../utils/http";

/**
 * Project Manager
 * @param {function} param0.onSelectProject - Function to pass project object as param
 * @returns {React.JSX}
 * @component
 */
const ProjectManager = ({
  onSelectProject,
}: {
  onSelectProject: (project: Record<string, any> | null) => void;
}) => {
  const [projects, setProjects] = useState<Record<string, any>[]>([]);
  const [editProject, setEditProject] = useState<Record<string, any>>({});
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Record<
    string,
    any
  > | null>(null); // project object
  const [projectToDelete, setProjectToDelete] = useState<Record<
    string,
    any
  > | null>(null);
  const [openConfirmDeleteDialog, setOpenConfirmDeleteDialog] = useState(false);

  const fetchProjects = async () => {
    try {
      const projectsData = await fetchJson<any[]>(
        `${serverUrl}/fileman/projects`,
      );
      setProjects(projectsData);
      console.log("ProjectManager:fetchProjects()", projectsData);

      if (projectsData.length === 1 && !selectedProject) {
        // Check if only one project and none selected yet
        onSelectProject(projectsData[0]);
        setSelectedProject(projectsData[0]);
      }
    } catch (error) {
      console.error("Error fetching projects:", error);
      // <handle error>
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  /**
   * Get files within a specified project
   * NOTE: Similar version in FileManager.tsx
   * @param {string} projectId - Project ID
   * @param {function} func - Callback with files as param
   * @returns {array} - Array of file metadata objects
   */
  // @ts-expect-error: Ignoring type check for function parameter
  const fetchFiles = async (projectId: string, func = (file: any) => {}) => {
    try {
      const projectResponse = await fetchJson<{ files?: any[] }>(
        `${serverUrl}/fileman/project/${projectId}`,
      );
      func(projectResponse.files || []);
      return projectResponse.files;
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  /**
   * Initiate the delete confirmation dialog
   * @param {object} project - Project metadata object
   */
  const handleDeleteProject = async (project: Record<string, any>) => {
    project.files = await fetchFiles(project.id);
    setProjectToDelete(project);
    setOpenConfirmDeleteDialog(true);
  };

  /**
   * Delete has been confirmed, delete the project and files
   */
  const handleConfirmDelete = async () => {
    if (projectToDelete) {
      try {
        await fetchJson(`${serverUrl}/fileman/project/${projectToDelete.id}`, {
          method: "DELETE",
        });
        fetchProjects();
        setOpenConfirmDeleteDialog(false);
        setProjectToDelete(null);

        if (selectedProject && selectedProject.id === projectToDelete.id) {
          setSelectedProject(null); // Clear selected project
          onSelectProject(null);
        }
      } catch (error) {
        console.error("Error deleting project:", error);
        setOpenConfirmDeleteDialog(false);
        setProjectToDelete(null);
      }
    }
  };

  const handleCloseConfirmDeleteDialog = () => {
    setOpenConfirmDeleteDialog(false);
    setProjectToDelete(null);
  };

  const handleAddProject = () => {
    setEditProject({ name: "", description: "" }); // Clear existing project data
    setOpenEditDialog(true);
  };

  const handleEditProject = (project: Record<string, any>) => {
    setEditProject(project);
    setOpenEditDialog(true);
  };

  const handleCloseEditDialog = () => {
    setEditProject({});
    setOpenEditDialog(false);
  };

  const handleSaveProject = async () => {
    try {
      const isEdit = editProject && editProject?.id;
      await fetchJson(
        isEdit
          ? `${serverUrl}/fileman/project/${editProject.id}`
          : `${serverUrl}/fileman/project`,
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(editProject),
        },
      );
      setEditProject({});
      fetchProjects();
      handleCloseEditDialog();
    } catch (error) {
      console.error("Error saving project:", error);
    }
  };

  return (
    <>
      <Typography variant="h6">Projects (Total: {size(projects)})</Typography>
      <Grid
        container
        spacing={2}
        direction="row"
        sx={{
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Grid size={2}>
          <Button variant="contained" size="small" onClick={handleAddProject}>
            Add Project
          </Button>
        </Grid>

        <Grid container size={10}>
          <List dense sx={{ width: "100%" }}>
            {projects.map((project: any) => (
              <React.Fragment key={`projects-${project.id}`}>
                <ListItemButton onClick={() => onSelectProject(project)}>
                  <Grid
                    container
                    size={12}
                    direction="row"
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Grid>
                      <RadioGroup
                        value={selectedProject?.id || null}
                        onChange={(e) => {
                          const newSelectedProject = projects.find(
                            (p: any) => p.id === e.target.value,
                          );
                          onSelectProject(newSelectedProject || null); // selected project state in parent
                          setSelectedProject(newSelectedProject || null); // keep selected state consistent
                        }}
                      >
                        <FormControlLabel
                          value={project.id}
                          control={<Radio />}
                          label={
                            <ListItemText
                              primary={project.name}
                              secondary={project.description}
                            />
                          }
                        />
                      </RadioGroup>
                    </Grid>
                    <Grid>
                      <Tooltip title="Edit Project Metadata">
                        <IconButton
                          size="small"
                          edge="end"
                          aria-label="edit"
                          onClick={(e) => {
                            e.stopPropagation(); // Prevent click from selecting the project
                            handleEditProject(project);
                          }}
                        >
                          <EditIcon color="primary" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete this project">
                        <IconButton
                          size="small"
                          edge="end"
                          aria-label="delete"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteProject(project);
                          }}
                        >
                          <DeleteIcon color="error" />
                        </IconButton>
                      </Tooltip>
                    </Grid>
                  </Grid>
                </ListItemButton>
                <Divider />
              </React.Fragment>
            ))}
          </List>
        </Grid>
      </Grid>

      {/* Edit/Add Project Dialog */}
      <Dialog open={openEditDialog} onClose={handleCloseEditDialog}>
        <DialogTitle>
          {editProject ? "Edit Project" : "Add Project"}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            variant="outlined"
            margin="dense"
            id="name"
            label="Project Name"
            type="text"
            value={get(editProject, "name", "")}
            onChange={(e) => {
              setEditProject({ ...editProject, name: e.target.value });
            }}
          />
          <TextField
            margin="dense"
            id="description"
            label="Project Description"
            type="text"
            fullWidth
            variant="outlined"
            multiline
            minRows={3}
            value={get(editProject, "description", "")}
            onChange={(e) =>
              setEditProject({ ...editProject, description: e.target.value })
            }
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleCloseEditDialog}>
            Cancel
          </Button>
          <Button variant="outlined" onClick={handleSaveProject}>
            {editProject ? "Save" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openConfirmDeleteDialog}
        onClose={handleCloseConfirmDeleteDialog}
      >
        <DialogTitle>Confirm Project Deletion</DialogTitle>
        <DialogContent>
          {projectToDelete && (
            <>
              <Alert severity="warning">
                <Typography variant="body1" gutterBottom>
                  Are you sure you want to delete the project "
                  <strong>{projectToDelete.name}</strong>"?
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  This action will also delete all associated files (Total
                  Files: {size(projectToDelete.files)}). This cannot be undone.
                </Typography>
              </Alert>
              {/* Files to be deleted */}
              <List dense sx={{ width: "100%" }}>
                {projectToDelete.files &&
                  projectToDelete.files.map((file: any) => (
                    <ListItem key={file.id}>
                      <ListItemIcon>
                        <DestroyIcon color="error" sx={{ size: "16px" }} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <React.Fragment
                            key={`prj-item-txt-primary-${file.id}`}
                          >
                            {`${file.name} (${toInteger(file.size / 1024 || 0)} kb)`}
                          </React.Fragment>
                        }
                        secondary={
                          <React.Fragment
                            key={`prj-item-txt-secondary-${file.id}`}
                          >
                            {`Created: ${file.createdAt}`}
                          </React.Fragment>
                        }
                      />
                    </ListItem>
                  ))}
              </List>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={handleCloseConfirmDeleteDialog}>
            Cancel
          </Button>
          <Button
            variant="outlined"
            onClick={handleConfirmDelete}
            color="error"
            autoFocus
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default ProjectManager;

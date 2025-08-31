import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getReports } from "../../../ApiServices/reportBaseUrlAllAPI";
import { deleteReport } from "../../../ApiServices/reportBaseUrlDeleteAPI";
import { addReport } from "../../../ApiServices/reportBaseUrlAddAPI";
import ConfirmModal from "../../common/ConfirmModel";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  Chip,
  Button,
  TextField,
  Checkbox,
  FormControlLabel,
  Modal,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Divider,
  CircularProgress,
  styled
} from "@mui/material";
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  ViewColumn as ViewColumnIcon,
  List as ListIcon,
  Close as CloseIcon,
  CheckCircle as CheckCircleIcon
} from "@mui/icons-material";

const CustomButton = styled(Button)({
  textTransform: 'none',
  boxShadow: 'none',
  '&:hover': {
    boxShadow: 'none'
  }
});

const ReportBuild2All = () => {
  const [gridData, setGridData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visibleColumns, setVisibleColumns] = useState({
    goTo: true,
    reportName: true,
    description: true,
    active: true,
    action: true,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState({ id: null, reportName: "" });

  // New data state
  const [newData, setNewData] = useState({
    reportName: "",
    description: "",
    active: false,
    isSql: false,
    Rpt_builder2_lines: [{ model: "" }]
  });

  // Menu states
  const [columnsAnchorEl, setColumnsAnchorEl] = useState(null);
  const [recordsAnchorEl, setRecordsAnchorEl] = useState(null);
  const columnsMenuOpen = Boolean(columnsAnchorEl);
  const recordsMenuOpen = Boolean(recordsAnchorEl);

  useEffect(() => {
    getAllReports();
  }, []);

  const filteredData = gridData
    .filter(
      (item) =>
        item.reportName &&
        item.reportName.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  const totalPages = Math.ceil(gridData.length / recordsPerPage);

  const handlePageChange = (event, value) => {
    setCurrentPage(value);
  };

  const handleRecordsPerPageChange = (value) => {
    setRecordsPerPage(value);
    setCurrentPage(1);
    setRecordsAnchorEl(null);
  };

  const getAllReports = async () => {
    setLoading(true);
    try {
      const data = await getReports();
      if (data.length === 0) {
        setError("No data Available");
      } else {
        setGridData(data);
      }
    } catch (err) {
      console.error("Error fetching reports:", err);
      setError("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const goToRunner = () => {
    navigate("/dashboard/reports");
  };

  const goToAdd = () => {
    setShowAddModal(true);
  };

  const goToLines = (report) => {
    navigate(`/dashboard/reportbuild2`, { 
      state: { 
        reportId: report.id, 
        report: report 
      } 
    });
  };

  const confirmDelete = (e, report) => {
    e.stopPropagation();
    setDeleteItem({
      id: report.id,
      reportName: report.reportName || "this report"
    });
    setShowConfirmModal(true);
  };

  const toggleColumn = (column) => {
    setVisibleColumns((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  };

  const handleDelete = async () => {
    const { id } = deleteItem;
    if (!id) {
      toast.error("Invalid ID. Deletion failed.");
      return;
    }

    try {
      await deleteReport(id);
      toast.success("Report deleted successfully");
      setGridData(gridData.filter(item => item.id !== id));
      setShowConfirmModal(false);
    } catch (err) {
      toast.error("Error deleting data");
      setShowConfirmModal(false);
    }
  };

  const handleAddSubmit = async () => {
    try {
      if (!newData.reportName.trim()) {
        toast.warning("Report name is required");
        return;
      }

      const payload = {
        reportName: newData.reportName,
        description: newData.description,
        active: newData.active,
        isSql: false,
        Rpt_builder2_lines: [{ model: "" }],
      };

      const response = await addReport(payload);

      if (response?.data?.id) {
        toast.success("Report added successfully");
        setGridData([...gridData, response.data]);
        setNewData({
          reportName: "",
          description: "",
          active: false,
          isSql: false,
          Rpt_builder2_lines: [{ model: "" }]
        });
        setShowAddModal(false);
        getAllReports();
      } else {
        toast.error("Failed to add report");
      }
    } catch (error) {
      toast.error("Failed to add report");
    }
  };

  const handleAddClose = () => {
    setShowAddModal(false);
  };

  const handleColumnsMenuClick = (event) => {
    setColumnsAnchorEl(event.currentTarget);
  };

  const handleColumnsMenuClose = () => {
    setColumnsAnchorEl(null);
  };

  const handleRecordsMenuClick = (event) => {
    setRecordsAnchorEl(event.currentTarget);
  };

  const handleRecordsMenuClose = () => {
    setRecordsAnchorEl(null);
  };

  return (
    <div>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <CircularProgress />
        </Box>
      ) : (
        <Box sx={{ p: 3 }}>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
              Report Builder2 (URL)
            </Typography>
            <Box>
              <CustomButton 
                variant="contained" 
                startIcon={<AddIcon />}
                onClick={goToRunner}
                sx={{ mr: 2 }}
              >
                Report Runner
              </CustomButton>
              <CustomButton 
                variant="contained" 
                startIcon={<AddIcon />}
                onClick={goToAdd}
              >
                Add
              </CustomButton>
            </Box>
          </Box>

          <TableContainer component={Paper} sx={{ mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f8f9fa' }}>
                  {visibleColumns.goTo && <TableCell>Go To</TableCell>}
                  {visibleColumns.reportName && <TableCell>Report Name</TableCell>}
                  {visibleColumns.description && <TableCell>Report Description</TableCell>}
                  {visibleColumns.active && <TableCell align="center">Active</TableCell>}
                  {visibleColumns.action && <TableCell align="center">Action</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={Object.values(visibleColumns).filter(Boolean).length} align="center">
                      No data available
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredData.filter(user => user.isSql === false).map(user => (
                    <TableRow key={user.id} hover>
                      {visibleColumns.goTo && (
                        <TableCell>
                          <Chip
                            label="Set Up"
                            color="primary"
                            onClick={() => goToLines(user)}
                            sx={{ cursor: 'pointer', textTransform: 'uppercase' }}
                          />
                        </TableCell>
                      )}
                      {visibleColumns.reportName && <TableCell>{user.reportName}</TableCell>}
                      {visibleColumns.description && <TableCell>{user.description}</TableCell>}
                      {visibleColumns.active && (
                        <TableCell align="center">
                          <Box
                            sx={{
                              fontWeight: user.active ? 'bold' : 'normal',
                              color: user.active ? 'green' : 'red',
                              backgroundColor: user.active ? 'rgba(0, 128, 0, 0.1)' : 'rgba(255, 0, 0, 0.1)',
                              px: 1,
                              py: 0.5,
                              borderRadius: 1,
                              display: 'inline-block'
                            }}
                          >
                            {user.active ? "Yes" : "No"}
                          </Box>
                        </TableCell>
                      )}
                      {visibleColumns.action && (
                        <TableCell align="center">
                          <IconButton
                            onClick={(e) => confirmDelete(e, user)}
                            color="error"
                          >
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {/* Manage Columns & Records Per Page */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <Box>
              <CustomButton
                variant="outlined"
                startIcon={<ViewColumnIcon />}
                onClick={handleColumnsMenuClick}
              >
                Manage Columns
              </CustomButton>
              <Menu
                anchorEl={columnsAnchorEl}
                open={columnsMenuOpen}
                onClose={handleColumnsMenuClose}
              >
                <MenuItem disabled>
                  <Typography variant="subtitle1" fontWeight="bold">Toggle Column Visibility</Typography>
                </MenuItem>
                <Divider />
                {[
                  { key: 'goTo', label: 'Go To' },
                  { key: 'reportName', label: 'Report Name' },
                  { key: 'description', label: 'Report Description' },
                  { key: 'active', label: 'Active Status' },
                  { key: 'action', label: 'Actions' }
                ].map(column => (
                  <MenuItem
                    key={column.key}
                    onClick={() => toggleColumn(column.key)}
                    sx={{ backgroundColor: 'white', color: '#333' }}
                  >
                    <Checkbox
                      checked={visibleColumns[column.key]}
                      sx={{ mr: 1 }}
                    />
                    {column.label}
                  </MenuItem>
                ))}
              </Menu>
            </Box>

            <Box>
              <CustomButton
                variant="outlined"
                startIcon={<ListIcon />}
                onClick={handleRecordsMenuClick}
              >
                Records Per Page
              </CustomButton>
              <Menu
                anchorEl={recordsAnchorEl}
                open={recordsMenuOpen}
                onClose={handleRecordsMenuClose}
              >
                <MenuItem disabled>
                  <Typography variant="subtitle1" fontWeight="bold">Records Per Page</Typography>
                </MenuItem>
                <Divider />
                {[1, 5, 10, 20, 50].map((number) => (
                  <MenuItem
                    key={number}
                    onClick={() => handleRecordsPerPageChange(number)}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'white',
                      color: '#333'
                    }}
                  >
                    <Typography fontWeight={recordsPerPage === number ? 'bold' : 'normal'}>
                      {number}
                    </Typography>
                    {recordsPerPage === number && (
                      <CheckCircleIcon color="primary" fontSize="small" />
                    )}
                  </MenuItem>
                ))}
              </Menu>
            </Box>
          </Box>

          {/* Pagination */}
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={handlePageChange}
              color="primary"
              showFirstButton
              showLastButton
            />
          </Box>

          {/* Add Modal */}
          <Modal open={showAddModal} onClose={handleAddClose}>
            <Box sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 400,
              bgcolor: 'background.paper',
              boxShadow: 24,
              p: 4,
              borderRadius: 1
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" color="primary.main">
                  Add New Report
                </Typography>
                <IconButton onClick={handleAddClose}>
                  <CloseIcon />
                </IconButton>
              </Box>
              <Box component="form" sx={{ mt: 2 }}>
                <TextField
                  fullWidth
                  label="Report Name"
                  variant="outlined"
                  value={newData.reportName}
                  onChange={(e) => setNewData({ ...newData, reportName: e.target.value })}
                  sx={{ mb: 3 }}
                  required
                />
                <TextField
                  fullWidth
                  label="Description"
                  variant="outlined"
                  value={newData.description}
                  onChange={(e) => setNewData({ ...newData, description: e.target.value })}
                  sx={{ mb: 3 }}
                  required
                />
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newData.active}
                      onChange={(e) => setNewData({ ...newData, active: e.target.checked })}
                    />
                  }
                  label="Active"
                  sx={{ mb: 3 }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                  <CustomButton variant="outlined" onClick={handleAddClose}>
                    Cancel
                  </CustomButton>
                  <CustomButton variant="contained" onClick={handleAddSubmit}>
                    Add Report
                  </CustomButton>
                </Box>
              </Box>
            </Box>
          </Modal>

          {/* Confirmation Modal */}
          <ConfirmModal
            open={showConfirmModal}
            onClose={() => setShowConfirmModal(false)}
            onConfirm={handleDelete}
            title="Confirm Deletion"
            message={`Are you sure you want to delete "${deleteItem.reportName}"? This action cannot be undone.`}
            confirmLabel="Delete"
            cancelLabel="Cancel"
            variant="error"
          />
        </Box>
      )}
    </div>
  );
};

export default ReportBuild2All;
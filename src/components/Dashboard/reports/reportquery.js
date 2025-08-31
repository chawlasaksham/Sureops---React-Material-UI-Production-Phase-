import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import ReportBuilderService from '../../../ApiServices/ReportBuilderService';
import {
  Container,
  Box,
  Button,
  Typography,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tab,
  Tabs,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Modal,
  Pagination,
  CircularProgress,
  Alert,
  Chip,
  IconButton,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  PlayArrow as RunIcon,
  Close as CloseIcon,
  Search as SearchIcon,
  KeyboardArrowDown as ArrowDownIcon,
  KeyboardArrowUp as ArrowUpIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ReportQuery = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [reportId, setReportId] = useState(null);

  // State for tabs
  const [activeTab, setActiveTab] = useState(0);
  const [tabs, setTabs] = useState(['Query 1']);

  // Database state
  const [databaseName, setDatabaseName] = useState('');
  const [databaseList, setDatabaseList] = useState([]);
  const [selectedDatabase, setSelectedDatabase] = useState(null);
  const [tableList, setTableList] = useState([]);
  const [allColumnList, setAllColumnList] = useState([]);

  // Selection state
  const [selectedTables, setSelectedTables] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [selectedConditions, setSelectedConditions] = useState([]);
  const [selectedParameters, setSelectedParameters] = useState([]);
  const [columnAliases, setColumnAliases] = useState({});

  // Query state
  const [sqlQuery, setSqlQuery] = useState('');
  const [queryResults, setQueryResults] = useState([]);
  const [queryColumns, setQueryColumns] = useState([]);
  const [isQueryRunning, setIsQueryRunning] = useState(false);
  const [queryError, setQueryError] = useState(null);

  // Report parameters
  const [dataParameter, setDataParameter] = useState('null');
  const [folderName, setFolderName] = useState('null');

  // Modal states
  const [dbModalOpen, setDbModalOpen] = useState(false);
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [conditionModalOpen, setConditionModalOpen] = useState(false);
  const [newDbModalOpen, setNewDbModalOpen] = useState(false);
  const [editDbModalOpen, setEditDbModalOpen] = useState(false);

  // Database form
  const [dbForm, setDbForm] = useState({
    name: '',
    conn_string: '',
    username: '',
    password: '',
    driver_class_name: '',
    description: '',
    active: null,
    type: ''
  });

  // Condition state
  const [conditions, setConditions] = useState([
    { andor: '', field: '', operator: '', value: '' }
  ]);

  // Pagination and search
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  // Get report ID from location
  useEffect(() => {
    if (location.state?.id) {
      setReportId(location.state.id);
      if (location.state.reportData) {
        setReportId(location.state.reportData.Rpt_builder2_lines[0].id);
      }
    }
  }, [location]);

  // Fetch database connections
  const fetchDatabases = async () => {
    try {
      const response = await ReportBuilderService.getDatabase();
      setDatabaseList(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch databases');
      console.error(error);
    }
  };

  // Fetch tables for selected database
  const fetchTables = async (dbName) => {
    try {
      const response = await ReportBuilderService.getTableListn(dbName);
      setTableList(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch tables');
      console.error(error);
    }
  };

  // Handle database selection
  const handleDbSelect = (db) => {
    setSelectedDatabase(db);
    setDatabaseName(db.name);
    setDbModalOpen(false);
    fetchTables(db.name);
  };

  // Generate query from selected tables
  const generateQuery = () => {
    if (selectedTables.length === 0) {
      toast.warning('Please select tables first');
      return;
    }

    const tableAliases = selectedTables.map((table, idx) => 
      `${table} ${String.fromCharCode(97 + idx)}`
    ).join(', ');

    const query = `SELECT * FROM ${tableAliases} WHERE 1=1`;
    setSqlQuery(query);
  };

  // Run SQL query
  const runQuery = async () => {
    if (!sqlQuery.trim()) {
      toast.warning('Please enter a query');
      return;
    }

    setIsQueryRunning(true);
    setQueryError(null);

    try {
      const response = await ReportBuilderService.getMasterData(sqlQuery);
      if (response?.data?.length) {
        setQueryResults(response.data);
        setQueryColumns(Object.keys(response.data[0]));
      } else {
        setQueryResults([]);
        setQueryColumns([]);
        toast.info('Query executed but no results returned');
      }
    } catch (error) {
      setQueryError(error.message || 'Failed to execute query');
      toast.error('Query execution failed');
    } finally {
      setIsQueryRunning(false);
    }
  };

  // Save report
  const saveReport = async () => {
    if (!reportId) {
      toast.warning('No report ID provided');
      return;
    }

    const reportData = {
      conn_name: databaseName,
      folderName,
      sql_str: sqlQuery,
      date_param_req: dataParameter,
      column_str: JSON.stringify(selectedColumns),
      adhoc_param_html: JSON.stringify(selectedColumns),
      std_param_html: JSON.stringify(selectedTables),
    };

    try {
      await ReportBuilderService.updaterbLineData(
        { header_id: reportId, model: JSON.stringify(reportData) },
        reportId
      );
      toast.success('Report saved successfully');
      setTimeout(() => navigate(-1), 1000);
    } catch (error) {
      toast.error('Failed to save report');
      console.error(error);
    }
  };

  // Add new tab
  const addTab = () => {
    setTabs([...tabs, `Query ${tabs.length + 1}`]);
    setActiveTab(tabs.length);
  };

  // Remove tab
  const removeTab = (index) => {
    if (tabs.length > 1) {
      const newTabs = tabs.filter((_, i) => i !== index);
      setTabs(newTabs);
      setActiveTab(Math.min(activeTab, newTabs.length - 1));
    }
  };

  // Add condition row
  const addCondition = () => {
    setConditions([...conditions, { andor: '', field: '', operator: '', value: '' }]);
  };

  // Remove condition row
  const removeCondition = (index) => {
    if (conditions.length > 1) {
      setConditions(conditions.filter((_, i) => i !== index));
    }
  };

  // Update condition
  const updateCondition = (index, field, value) => {
    const updated = [...conditions];
    updated[index][field] = value;
    setConditions(updated);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">
          SQL Worksheet - {databaseName || 'No database selected'}
          <Button 
            variant="contained" 
            color="primary" 
            size="small" 
            sx={{ ml: 2 }}
            onClick={() => {
              fetchDatabases();
              setDbModalOpen(true);
            }}
          >
            Switch
          </Button>
          <Button 
            variant="contained" 
            color="secondary" 
            size="small" 
            sx={{ ml: 1 }}
            onClick={() => setNewDbModalOpen(true)}
          >
            Add New
          </Button>
        </Typography>
        <Button 
          variant="contained" 
          startIcon={<AddIcon />}
          onClick={addTab}
        >
          New Tab
        </Button>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs 
          value={activeTab} 
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="scrollable"
          scrollButtons="auto"
        >
          {tabs.map((tab, index) => (
            <Tab 
              key={index}
              label={
                <Box display="flex" alignItems="center">
                  {tab}
                  {tabs.length > 1 && (
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTab(index);
                      }}
                      sx={{ ml: 1 }}
                    >
                      <CloseIcon fontSize="small" />
                    </IconButton>
                  )}
                </Box>
              }
            />
          ))}
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box mt={2}>
        {/* Table Selection */}
        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          <FormControl fullWidth variant="outlined" sx={{ minWidth: 200 }}>
            <InputLabel>Tables</InputLabel>
            <Select
              multiple
              value={selectedTables}
              onChange={(e) => setSelectedTables(e.target.value)}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} />
                  ))}
                </Box>
              )}
            >
              {tableList.map((table) => (
                <MenuItem key={table} value={table}>
                  {table}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button 
            variant="contained" 
            color="primary"
            onClick={generateQuery}
            disabled={!selectedTables.length}
          >
            Generate Query
          </Button>
        </Box>

        {/* Column Selection */}
        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          <FormControl fullWidth variant="outlined" sx={{ minWidth: 200 }}>
            <InputLabel>Columns</InputLabel>
            <Select
              multiple
              value={selectedColumns}
              onChange={(e) => setSelectedColumns(e.target.value)}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={value} />
                  ))}
                </Box>
              )}
            >
              {allColumnList.map((column) => (
                <MenuItem key={column} value={column}>
                  {column}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Button 
            variant="outlined" 
            onClick={() => setColumnModalOpen(true)}
            disabled={!selectedColumns.length}
          >
            Edit Aliases
          </Button>
        </Box>

        {/* Conditions */}
        <Box display="flex" gap={2} mb={3}>
          <Button 
            variant="outlined" 
            onClick={() => setConditionModalOpen(true)}
          >
            Add Conditions
          </Button>
        </Box>

        {/* Report Parameters */}
        <Box display="flex" gap={2} mb={3} flexWrap="wrap">
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Data Parameters</InputLabel>
            <Select
              value={dataParameter}
              onChange={(e) => setDataParameter(e.target.value)}
              label="Data Parameters"
            >
              <MenuItem value="null">Select</MenuItem>
              <MenuItem value="Yes">Yes</MenuItem>
              <MenuItem value="No">No</MenuItem>
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Folder Name</InputLabel>
            <Select
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              label="Folder Name"
            >
              <MenuItem value="null">Select</MenuItem>
              <MenuItem value="Report 1">Report 1</MenuItem>
              <MenuItem value="Report 2">Report 2</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {/* Query Editor */}
        <Box mb={3}>
          <Box display="flex" gap={1} mb={1}>
            <Button 
              variant="contained" 
              startIcon={<SearchIcon />}
              onClick={() => setQueryModalOpen(true)}
            >
              Select Query
            </Button>
            <Button 
              variant="contained" 
              startIcon={<SaveIcon />}
              onClick={() => toast.info('Save query functionality')}
            >
              Save Query
            </Button>
          </Box>
          <TextField
            fullWidth
            multiline
            minRows={5}
            value={sqlQuery}
            onChange={(e) => setSqlQuery(e.target.value)}
            placeholder="Enter your SQL query here..."
            variant="outlined"
            sx={{ 
              '& .MuiOutlinedInput-root': {
                fontFamily: 'monospace',
                fontSize: '0.875rem'
              }
            }}
          />
        </Box>

        {/* Action Buttons */}
        <Box display="flex" justifyContent="flex-end" gap={2} mb={3}>
          <Button 
            variant="contained" 
            color="success"
            onClick={saveReport}
          >
            Save Report
          </Button>
          <Button 
            variant="contained" 
            color="primary"
            startIcon={<RunIcon />}
            onClick={runQuery}
            disabled={!sqlQuery.trim()}
          >
            Run Query
          </Button>
        </Box>

        {/* Query Results */}
        {isQueryRunning ? (
          <Box display="flex" justifyContent="center" my={4}>
            <CircularProgress />
          </Box>
        ) : queryError ? (
          <Alert severity="error" sx={{ mb: 3 }}>
            {queryError}
          </Alert>
        ) : queryResults.length > 0 ? (
          <Paper sx={{ overflow: 'auto', mb: 3 }}>
            <Table>
              <TableHead>
                <TableRow>
                  {queryColumns.map((col) => (
                    <TableCell key={col}>{col}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {queryResults.map((row, i) => (
                  <TableRow key={i}>
                    {queryColumns.map((col) => (
                      <TableCell key={col}>
                        {typeof row[col] === 'object' 
                          ? JSON.stringify(row[col]) 
                          : row[col]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        ) : null}
      </Box>

      {/* Database Selection Modal */}
      <Dialog 
        open={dbModalOpen} 
        onClose={() => setDbModalOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            Select Database
            <TextField
              size="small"
              placeholder="Search databases..."
              sx={{ width: 300 }}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1 }} />
              }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Database Name</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {databaseList
                .filter(db => 
                  db.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  db.description?.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((db) => (
                  <TableRow key={db.id} hover>
                    <TableCell>
                      <Button onClick={() => handleDbSelect(db)}>
                        {db.name}
                      </Button>
                    </TableCell>
                    <TableCell>{db.description || '-'}</TableCell>
                    <TableCell>
                      {db.active ? (
                        <Chip icon={<CheckCircleIcon />} label="Active" color="success" size="small" />
                      ) : (
                        <Chip icon={<CancelIcon />} label="Inactive" color="error" size="small" />
                      )}
                    </TableCell>
                    <TableCell>{db.type || '-'}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => {
                        setDbForm(db);
                        setEditDbModalOpen(true);
                      }}>
                        <EditIcon color="primary" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDbModalOpen(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Column Alias Modal */}
      <Dialog
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Column Aliases</DialogTitle>
        <DialogContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Column</TableCell>
                <TableCell>Alias</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {selectedColumns.map((col, i) => (
                <TableRow key={i}>
                  <TableCell>{col}</TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={columnAliases[col] || col.split('.')[1] || col}
                      onChange={(e) => 
                        setColumnAliases({ ...columnAliases, [col]: e.target.value })
                      }
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton onClick={() => {
                      setSelectedColumns(selectedColumns.filter(c => c !== col));
                      const newAliases = { ...columnAliases };
                      delete newAliases[col];
                      setColumnAliases(newAliases);
                    }}>
                      <DeleteIcon color="error" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setColumnModalOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => setColumnModalOpen(false)}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>

      {/* Condition Modal */}
      <Dialog
        open={conditionModalOpen}
        onClose={() => setConditionModalOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Add Conditions</DialogTitle>
        <DialogContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>AND/OR</TableCell>
                <TableCell>Field</TableCell>
                <TableCell>Operator</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {conditions.map((cond, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Select
                      size="small"
                      value={cond.andor}
                      onChange={(e) => updateCondition(i, 'andor', e.target.value)}
                      sx={{ minWidth: 100 }}
                    >
                      <MenuItem value="">None</MenuItem>
                      <MenuItem value="AND">AND</MenuItem>
                      <MenuItem value="OR">OR</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={cond.field}
                      onChange={(e) => updateCondition(i, 'field', e.target.value)}
                      sx={{ minWidth: 150 }}
                    >
                      <MenuItem value="">Select Field</MenuItem>
                      {allColumnList.map((col) => (
                        <MenuItem key={col} value={col}>{col}</MenuItem>
                      ))}
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select
                      size="small"
                      value={cond.operator}
                      onChange={(e) => updateCondition(i, 'operator', e.target.value)}
                      sx={{ minWidth: 150 }}
                    >
                      <MenuItem value="=">=</MenuItem>
                      <MenuItem value="!=">!=</MenuItem>
                      <MenuItem value=">">></MenuItem>
                      <MenuItem value="<">{"<"}</MenuItem>
                      <MenuItem value="LIKE">LIKE</MenuItem>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={cond.value}
                      onChange={(e) => updateCondition(i, 'value', e.target.value)}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton 
                      onClick={() => removeCondition(i)}
                      disabled={conditions.length <= 1}
                    >
                      <DeleteIcon color="error" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button 
            variant="outlined" 
            startIcon={<AddIcon />}
            onClick={addCondition}
            sx={{ mt: 2 }}
          >
            Add Condition
          </Button>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConditionModalOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={() => {
              // Apply conditions to query
              setConditionModalOpen(false);
            }}
          >
            Apply
          </Button>
        </DialogActions>
      </Dialog>

      {/* New Database Modal */}
      <Dialog
        open={newDbModalOpen}
        onClose={() => setNewDbModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add New Database Connection</DialogTitle>
        <DialogContent>
          <Box component="form" sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              fullWidth
              label="Database Name"
              required
              value={dbForm.name}
              onChange={(e) => setDbForm({ ...dbForm, name: e.target.value })}
            />
            <TextField
              margin="normal"
              fullWidth
              label="Connection String"
              required
              value={dbForm.conn_string}
              onChange={(e) => setDbForm({ ...dbForm, conn_string: e.target.value })}
              placeholder="jdbc:mysql://host:port/db"
            />
            <Box display="flex" gap={2}>
              <TextField
                margin="normal"
                fullWidth
                label="Username"
                required
                value={dbForm.username}
                onChange={(e) => setDbForm({ ...dbForm, username: e.target.value })}
              />
              <TextField
                margin="normal"
                fullWidth
                label="Password"
                type="password"
                required
                value={dbForm.password}
                onChange={(e) => setDbForm({ ...dbForm, password: e.target.value })}
              />
            </Box>
            <TextField
              margin="normal"
              fullWidth
              label="Driver Class"
              required
              value={dbForm.driver_class_name}
              onChange={(e) => setDbForm({ ...dbForm, driver_class_name: e.target.value })}
              placeholder="com.mysql.jdbc.Driver"
            />
            <Box display="flex" gap={2}>
              <FormControl fullWidth margin="normal">
                <InputLabel>Type</InputLabel>
                <Select
                  value={dbForm.type}
                  onChange={(e) => setDbForm({ ...dbForm, type: e.target.value })}
                  label="Type"
                  required
                >
                  <MenuItem value="MySQL">MySQL</MenuItem>
                  <MenuItem value="PostgreSQL">PostgreSQL</MenuItem>
                  <MenuItem value="Oracle">Oracle</MenuItem>
                  <MenuItem value="SQL Server">SQL Server</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth margin="normal">
                <InputLabel>Status</InputLabel>
                <Select
                  value={dbForm.active === null ? '' : dbForm.active}
                  onChange={(e) => setDbForm({ 
                    ...dbForm, 
                    active: e.target.value === '' ? null : e.target.value === 'true' 
                  })}
                  label="Status"
                >
                  <MenuItem value="">Select</MenuItem>
                  <MenuItem value="true">Active</MenuItem>
                  <MenuItem value="false">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <TextField
              margin="normal"
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={dbForm.description}
              onChange={(e) => setDbForm({ ...dbForm, description: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewDbModalOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={async () => {
              try {
                await ReportBuilderService.createdb(dbForm);
                toast.success('Database added successfully');
                setNewDbModalOpen(false);
                fetchDatabases();
              } catch (error) {
                toast.error('Failed to add database');
                console.error(error);
              }
            }}
          >
            Add Database
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Database Modal */}
      <Dialog
        open={editDbModalOpen}
        onClose={() => setEditDbModalOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Edit Database Connection</DialogTitle>
        <DialogContent>
          {/* Same form as new database modal */}
          <Box component="form" sx={{ mt: 1 }}>
            <TextField
              margin="normal"
              fullWidth
              label="Database Name"
              required
              value={dbForm.name}
              onChange={(e) => setDbForm({ ...dbForm, name: e.target.value })}
            />
            {/* ... other fields same as new database modal ... */}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDbModalOpen(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={async () => {
              try {
                await ReportBuilderService.updateSqlModel(dbForm.id, dbForm);
                toast.success('Database updated successfully');
                setEditDbModalOpen(false);
                fetchDatabases();
              } catch (error) {
                toast.error('Failed to update database');
                console.error(error);
              }
            }}
          >
            Update Database
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ReportQuery;
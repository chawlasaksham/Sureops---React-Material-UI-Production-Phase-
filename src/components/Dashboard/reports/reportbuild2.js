import React, { useState, useEffect } from "react";
import ReportBuilderService from "../../../ApiServices/ReportBuilderService";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  Container,
  Box,
  Typography,
  TextField,
  Checkbox,
  FormControlLabel,
  Button,
  Chip,
  Divider,
  Paper,
  Grid,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Autocomplete,
  IconButton
} from "@mui/material";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { ArrowBack, Check, List as ListIcon } from "@mui/icons-material";

const ReportBuild2 = () => {
  const location = useLocation();
  const params = useParams();
  const reportId = params.id || location.state?.reportId;
  const navigate = useNavigate();
  
  const [entryForm, setEntryForm] = useState({
    id: reportId,
    url: "",
    date_param_req: false,
    std_param_html: [],
    adhoc_param_html: "",
  });
  
  const [keysFromUrl, setKeysFromUrl] = useState([]);
  const [databaseList, setDatabaseList] = useState([]);
  const [lineId, setLineId] = useState(null);
  const [builderLineData, setBuilderLineData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (reportId) {
      getReportById(reportId);
    }
  }, [reportId]);

  const fetchDatabaseList = async () => {
    try {
      const response = await ReportBuilderService.getDatabase();
      if (response && response.data) {
        setDatabaseList(response.data);
      }
    } catch (error) {
      console.error("Failed to load database list:", error);
    }
  };

  const getReportById = async (id) => {
    setLoading(true);
    try {
      const response = await ReportBuilderService.getrbDetailsById(id);
      
      if (!response || !response.data) {
        console.error("No report data found");
        return;
      }
      
      const report = response.data;
      const lineData = report.rpt_builder2_lines || [];
      
      if (lineData.length === 0) {
        console.warn("No report line data found");
        return;
      }
      
      setLineId(lineData[0].id);
      
      if (lineData[0].model && lineData[0].model !== '') {
        try {
          const parsedData = JSON.parse(lineData[0].model);
          setBuilderLineData(parsedData);
          
          if (parsedData && parsedData.length > 0) {
            const stdParams = parsedData[0].std_param_html || [];
            const stdParamsArray = Array.isArray(stdParams) ? stdParams : 
              (typeof stdParams === 'string' && stdParams.length > 0) ? [stdParams] : [];
              
            setEntryForm({
              id: lineId,
              std_param_html: stdParamsArray,
              adhoc_param_html: parsedData[0].adhoc_param_html || "",
              date_param_req: parsedData[0].date_param_req || false,
              url: parsedData[0].url || "",
            });
          }
        } catch (parseError) {
          console.error("Error parsing report data:", parseError);
        }
      }
    } catch (error) {
      console.error("Failed to load report details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEntryForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleAutocompleteChange = (event, newValue) => {
    setEntryForm(prev => ({
      ...prev,
      std_param_html: newValue
    }));
  };

  const getKeys = async (url) => {
    if (!url) {
      toast.info("Please enter a URL");
      return;
    }
    
    const loadingToastId = toast.info("Loading...");
    
    try {
      const response = await ReportBuilderService.getcolumnDetailsByurl(url);
      toast.dismiss(loadingToastId);
      
      if (response && response.data) {
        setKeysFromUrl(response.data);
        setEntryForm(prev => ({
          ...prev,
          adhoc_param_html: response.data
        }));
        toast.success("Success");
      } else {
        toast.info("No data found");
      }
    } catch (error) {
      toast.dismiss(loadingToastId);
      console.error("Failed to fetch keys:", error);
      toast.error("Operation failed");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (!entryForm.url) {
      toast.info("URL is required");
      return;
    }
    
    if (!lineId) {
      toast.error("Operation failed");
      return;
    }
    
    try {
      const updatedBuilderLineData = [...builderLineData];
      
      if (updatedBuilderLineData.length === 0) {
        updatedBuilderLineData.push({});
      }
      
      updatedBuilderLineData[0] = {
        std_param_html: entryForm.std_param_html,
        adhoc_param_html: entryForm.adhoc_param_html,
        date_param_req: entryForm.date_param_req,
        url: entryForm.url,
      };
      
      const payload = {
        model: JSON.stringify(updatedBuilderLineData)
      };
      
      await ReportBuilderService.updaterbLineData(payload, lineId);
      toast.success("Report updated successfully");
      navigate("/admin/reportbuild2all");
    } catch (error) {
      console.error("Failed to update the report:", error);
      toast.error("Update failed");
    }
  };
  
  const handleBack = () => {
    navigate("/admin/reportbuild2all");
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 8 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 500 }}>
            <strong>REPORT SET UP - Project Details Report</strong>
          </Typography>
          <Chip label="Edit Mode" color="info" sx={{ ml: 2 }} />
          {reportId && (
            <Chip 
              label={`ID: ${reportId}`} 
              color="primary" 
              sx={{ ml: 1 }} 
            />
          )}
        </Box>
        
        <Divider sx={{ my: 3 }} />

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <TextField
                  fullWidth
                  label="Get URL"
                  name="url"
                  value={entryForm.url}
                  onChange={handleInputChange}
                  placeholder="Enter URL"
                  variant="outlined"
                />
                <Button
                  variant="contained"
                  onClick={() => getKeys(entryForm.url)}
                  sx={{ 
                    minWidth: 'auto',
                    height: '56px',
                    px: 2
                  }}
                >
                  <ListIcon />
                </Button>
              </Box>
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControlLabel
                control={
                  <Checkbox
                    name="date_param_req"
                    checked={entryForm.date_param_req}
                    onChange={handleInputChange}
                  />
                }
                label="Include Date Filter"
                sx={{ mt: 1 }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Standard Parameters
              </Typography>
              <Autocomplete
                multiple
                options={keysFromUrl}
                value={entryForm.std_param_html}
                onChange={handleAutocompleteChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    variant="outlined"
                    label="Select Parameters"
                    placeholder="Choose parameters"
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      label={option}
                      {...getTagProps({ index })}
                      key={option}
                      color="primary"
                    />
                  ))
                }
                sx={{
                  '& .MuiAutocomplete-tag': {
                    backgroundColor: '#1976d2',
                    color: 'white',
                  }
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>List</InputLabel>
                <Select
                  label="List"
                  defaultValue=""
                  sx={{ minWidth: 120 }}
                >
                  <MenuItem value="">
                    <em>Choose from list</em>
                  </MenuItem>
                  {databaseList.map((item, index) => (
                    <MenuItem key={index} value={item.name}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, gap: 2 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              startIcon={<ArrowBack />}
              sx={{
                borderRadius: '20px',
                fontWeight: 'bold',
                px: 3,
                py: 1
              }}
            >
              BACK
            </Button>
            <Button
              type="submit"
              variant="contained"
              startIcon={<Check />}
              sx={{
                borderRadius: '20px',
                fontWeight: 'bold',
                px: 3,
                py: 1
              }}
            >
              UPDATE
            </Button>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default ReportBuild2;
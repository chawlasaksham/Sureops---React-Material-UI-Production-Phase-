import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, Routes, Route, Navigate, Outlet } from "react-router-dom";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  useTheme,
  styled,
  Menu,
  MenuItem,
  Avatar,
  Typography,
  Tooltip,
  CircularProgress,
  Alert,
  AlertTitle,
  Button
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  ExpandMore,
  ExpandLess,
  Description as DescriptionIcon,
  Error as ErrorIcon,
  Storage as StorageIcon,
  SwapHoriz as SwapHorizIcon,
  Home as HomeIcon,
  Settings as SettingsIcon,
  GridView as GridViewIcon,
  BarChart as BarChartIcon,
  Apps as AppsIcon,
  Person as PersonIcon,
  Language as LanguageIcon,
  LockReset as LockResetIcon,
  Logout as LogoutIcon,
  Info as InfoIcon,
  Menu as MenuIcon
} from '@mui/icons-material';
import apiService from '../../APIRequestService/APIServices';
import UserMaintanceComponent from "./UserMaintance";
import UserGroupMaintanceComponent from "./UserGroupMaintance/UserGroupMaintance";
import MenuMaintanceComponent from "./MenuMaintance/MenuMaintance";
import MenuAccessControlComponent from "./MenuAccessControl/MenuAccessControl";
import SystemParametersComponent from "./SystemParameters/SystemParameters";
import AccessTypeComponent from "./AccessType/AccessType";
import ApiRegistery from "./ApiRegistery/ApiRegistery";
import TokenRegistery from "./TokenRegistery/TokenRegistery";
import HomePage from "./HomePage";
import Setup from "./Setup";
import SequenceGenerator from "./document sequence/sequencegenerator";
import About from "./dropdown/about";
import Profile from "./dropdown/profile";
import DashboardRunnerAll from "./../dashboardnew/dashboardrunner/dashboardrunnerall";
import DashboardNewAll from "../dashboardnew/dashboardbuildernewall";
import DashboardNewAdd from "../dashboardnew/dashboardadd/dashboardbuilderadd";
import DashboardNewEdit from "../dashboardnew/editdashboard/editformdashboard"; 
import EditNewDash from "../dashboardnew/editdashboard/editdashboard";
import DashboardRunner from "../dashboardnew/dashboardrunner/dashboardrunner";
import SubMenuMaintenance from "./sub menu/submenumaintanence"; 
import ReportRunnerAll from "./reports/reportrunnerall";
import Report from "./reports/Report";
import ReportBuilderSQL from "./reports/reportbuildersql";
import ReportBuild2All from "./reports/reportbuild2all";
import ReportBuild2 from "./reports/reportbuild2";
import Error404 from "./error404";
import ReportQuery from "./reports/reportquery"; 
const Dashboard = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const [menus, setMenus] = useState([]);
  const [subMenuItems, setSubMenuItems] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [openSubmenus, setOpenSubmenus] = useState({});
  const [anchorEl, setAnchorEl] = useState(null);
  const [submenuAnchorEl, setSubmenuAnchorEl] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [lastFetchTime, setLastFetchTime] = useState(0);

  const drawerWidth = 220;
  const collapsedWidth = 60;

  const safeNavigate = useCallback((path) => {
    if (!path || path === '#' || path === 'null' || path === 'undefined') {
      navigate('/error404');
      return;
    }

    const dashboardPath = path.startsWith('/dashboard/') ? path : `/dashboard/${path.replace(/^\//, '')}`;
    
    try {
      navigate(dashboardPath);
    } catch (error) {
      console.error('Navigation failed:', error);
      navigate('/error404');
    }
  }, [navigate]);

  const handleMenuItemClick = useCallback((menu) => {
    if (!menu.main_menu_action_name || 
        menu.main_menu_action_name === '#' || 
        menu.main_menu_action_name === 'null' || 
        menu.main_menu_action_name === 'undefined') {
      navigate('/error404');
      return;
    }

    safeNavigate(menu.main_menu_action_name);
  }, [navigate, safeNavigate]);

  const loadMenuData = useCallback(async () => {
    try {
      const response = await apiService.get('/api1/submenu1');
      const mainMenuItems = Array.isArray(response.data) ? response.data : [];
      
      if (mainMenuItems.length === 0) {
        console.warn("No menu items returned from API");
      }

      setMenus(mainMenuItems);

      const subMenuPromises = mainMenuItems.map(item => 
        apiService.get(`/api1/submenu1/${item.menuItemId}`)
          .then(res => Array.isArray(res.data) ? res.data : [])
          .catch(() => [])
      );

      const subMenus = await Promise.all(subMenuPromises);
      const subMenuMap = {};
      mainMenuItems.forEach((item, index) => {
        subMenuMap[item.menuItemId] = subMenus[index] || [];
      });
      setSubMenuItems(subMenuMap);
    } catch (err) {
      console.error("Failed to load menu data:", err);
      
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      
      setError(err.message || "Failed to load menu data");
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    setCurrentUser(user);

    if (Date.now() - lastFetchTime > 300000) { // 5 minute cache
      loadMenuData();
      setLastFetchTime(Date.now());
    }
  }, [loadMenuData, lastFetchTime]);

  const getIconComponent = (iconName) => {
    switch (iconName) {
      case "fa-database": return <StorageIcon />;
      case "fa-exclamation-circle": return <ErrorIcon />;
      default: return <AppsIcon />;
    }
  };

  const handleSidebarToggle = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const toggleSubmenu = (menuItemId) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [menuItemId]: !prev[menuItemId]
    }));
  };

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleSubmenuOpen = (event) => {
    setSubmenuAnchorEl(event.currentTarget);
  };

  const handleSubmenuClose = () => {
    setSubmenuAnchorEl(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    handleMenuClose();
  };

  const handleLanguageSelect = (lang) => {
    localStorage.setItem("appLanguage", lang);
    handleSubmenuClose();
    handleMenuClose();
    window.location.reload();
  };

  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  const DrawerHeader = styled('div')(({ theme }) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    padding: theme.spacing(0, 1),
    ...theme.mixins.toolbar,
  }));

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <CircularProgress />
      <Typography variant="body1" sx={{ ml: 2 }}>Loading menu...</Typography>
    </Box>
  );

  if (error) return (
    <Box sx={{ p: 3 }}>
      <Alert severity="error">
        <AlertTitle>Error Loading Menu</AlertTitle>
        {error}
        <Button 
          variant="contained" 
          color="primary" 
          sx={{ mt: 2 }}
          onClick={() => window.location.reload()}
        >
          Try Again
        </Button>
      </Alert>
    </Box>
  );

  return (
    <div className="flex flex-col h-screen">
      {/* Navbar */}
      <div className="h-16 flex-shrink-0 bg-gray-800 text-white p-4 z-10">
        <div className="flex justify-between items-center h-full">
          <div className="flex items-center">
            <IconButton 
              color="inherit" 
              onClick={toggleMobileSidebar}
              sx={{ display: { xs: 'block', lg: 'none' }, mr: 2 }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Dashboard
            </Typography>
          </div>

          <Box sx={{ display: { xs: 'none', lg: 'flex' }, gap: 2 }}>
            <Tooltip title="Home">
              <IconButton color="inherit" onClick={() => navigate('/dashboard')}>
                <HomeIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Settings">
              <IconButton color="inherit" onClick={() => safeNavigate('/dashboard/setup')}>
                <SettingsIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Dashboard">
              <IconButton color="inherit" onClick={() => safeNavigate('/dashboard/dashboard-runner-all')}>
                <GridViewIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Reports">
              <IconButton color="inherit" onClick={() => safeNavigate('/dashboard/reports')}>
                <BarChartIcon />
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Tooltip title="Account settings">
              <IconButton
                onClick={handleMenuOpen}
                size="small"
                sx={{ ml: 2 }}
                aria-controls={anchorEl ? 'account-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={anchorEl ? 'true' : undefined}
              >
                <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                  <PersonIcon fontSize="small" />
                </Avatar>
                <Typography variant="body1" sx={{ ml: 1, color: 'white', display: { xs: 'none', lg: 'block' } }}>
                  {currentUser ? currentUser.fullname || currentUser.username || currentUser.email : "Guest"}
                </Typography>
              </IconButton>
            </Tooltip>
          </Box>

          <Menu
            anchorEl={anchorEl}
            id="account-menu"
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
            onClick={handleMenuClose}
            PaperProps={{
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                mt: 1.5,
                '& .MuiAvatar-root': {
                  width: 32,
                  height: 32,
                  ml: -0.5,
                  mr: 1,
                },
                '&:before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={() => safeNavigate('/dashboard/about')}>
              <ListItemIcon>
                <InfoIcon fontSize="small" />
              </ListItemIcon>
              About
            </MenuItem>
            <MenuItem onClick={() => safeNavigate('/dashboard/profile')}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              My Profile
            </MenuItem>
            <MenuItem onClick={() => safeNavigate('/dashboard/dashboard-runner-all')}>
              <ListItemIcon>
                <GridViewIcon fontSize="small" />
              </ListItemIcon>
              Activity
            </MenuItem>
            <MenuItem 
              onClick={handleSubmenuOpen}
              onMouseEnter={handleSubmenuOpen}
            >
              <ListItemIcon>
                <LanguageIcon fontSize="small" />
              </ListItemIcon>
              Choose Language
              {Boolean(submenuAnchorEl) ? <ExpandLess sx={{ ml: 1 }} /> : <ExpandMore sx={{ ml: 1 }} />}
            </MenuItem>
            <MenuItem onClick={() => safeNavigate('/dashboard/resetpassword')}>
              <ListItemIcon>
                <LockResetIcon fontSize="small" />
              </ListItemIcon>
              Reset Password
            </MenuItem>
            <Divider />
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Menu>

          <Menu
            anchorEl={submenuAnchorEl}
            open={Boolean(submenuAnchorEl)}
            onClose={handleSubmenuClose}
            MenuListProps={{
              onMouseLeave: handleSubmenuClose,
              'aria-labelledby': 'language-button',
            }}
            anchorOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'left',
            }}
          >
            <MenuItem onClick={() => handleLanguageSelect("en")}>English</MenuItem>
            <MenuItem onClick={() => handleLanguageSelect("hi")}>Hindi</MenuItem>
            <MenuItem onClick={() => handleLanguageSelect("ta")}>Tamil</MenuItem>
            <MenuItem onClick={() => handleLanguageSelect("te")}>Telugu</MenuItem>
          </Menu>
        </div>
      </div>

      {/* Mobile Sidebar */}
      <Drawer
        variant="temporary"
        open={mobileSidebarOpen}
        onClose={toggleMobileSidebar}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', lg: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: 240 },
        }}
      >
        <Box sx={{ p: 2 }}>
          <List>
            <ListItemButton onClick={() => { safeNavigate('/dashboard'); toggleMobileSidebar(); }}>
              <ListItemIcon><HomeIcon /></ListItemIcon>
              <ListItemText primary="Home" />
            </ListItemButton>
            <ListItemButton onClick={() => { safeNavigate('/dashboard/setup'); toggleMobileSidebar(); }}>
              <ListItemIcon><SettingsIcon /></ListItemIcon>
              <ListItemText primary="Settings" />
            </ListItemButton>
            <ListItemButton onClick={() => { safeNavigate('/dashboard/dashboard-runner-all'); toggleMobileSidebar(); }}>
              <ListItemIcon><GridViewIcon /></ListItemIcon>
              <ListItemText primary="Dashboard" />
            </ListItemButton>
            <ListItemButton onClick={() => { safeNavigate('/dashboard/reports'); toggleMobileSidebar(); }}>
              <ListItemIcon><BarChartIcon /></ListItemIcon>
              <ListItemText primary="Reports" />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', lg: 'block' },
            width: sidebarCollapsed ? collapsedWidth : drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: sidebarCollapsed ? collapsedWidth : drawerWidth,
              boxSizing: 'border-box',
              backgroundColor: theme.palette.grey[200],
              borderRight: '1px solid rgba(0, 0, 0, 0.12)',
              transition: theme.transitions.create('width', {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
              overflowX: 'hidden',
              height: 'calc(100vh - 64px)',
              position: 'relative',
            },
          }}
        >
          <DrawerHeader>
            <IconButton onClick={handleSidebarToggle} size="small">
              {sidebarCollapsed ? <ChevronRight /> : <ChevronLeft />}
            </IconButton>
          </DrawerHeader>
          <Divider />
          <List>
            {menus.map((menuItem) => {
              const subItems = subMenuItems[menuItem.menuItemId] || [];
              const hasSubItems = subItems.length > 0;
              
              return (
                <div key={menuItem.menuItemId}>
                  <ListItem disablePadding>
                    <ListItemButton
                      onClick={() => {
                        if (hasSubItems) {
                          toggleSubmenu(menuItem.menuItemId);
                        } else {
                          handleMenuItemClick(menuItem);
                        }
                      }}
                      sx={{
                        minHeight: 48,
                        justifyContent: sidebarCollapsed ? 'center' : 'initial',
                        px: 2.5,
                        '&:hover': {
                          backgroundColor: 'rgba(0, 0, 0, 0.04)'
                        }
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 0,
                          mr: sidebarCollapsed ? 'auto' : 3,
                          justifyContent: 'center',
                          color: 'inherit'
                        }}
                      >
                        {getIconComponent(menuItem.main_menu_icon_name)}
                      </ListItemIcon>
                      {!sidebarCollapsed && (
                        <>
                          <ListItemText primary={menuItem.menuItemDesc} />
                          {hasSubItems && (
                            openSubmenus[menuItem.menuItemId] ? <ExpandLess /> : <ExpandMore />
                          )}
                        </>
                      )}
                    </ListItemButton>
                  </ListItem>
                  
                  {hasSubItems && !sidebarCollapsed && (
                    <Collapse in={openSubmenus[menuItem.menuItemId]} timeout="auto" unmountOnExit>
                      <List component="div" disablePadding>
                        {subItems.map((subItem) => (
                          <ListItemButton
                            key={subItem.menuItemId}
                            onClick={() => handleMenuItemClick(subItem)}
                            sx={{ pl: 4 }}
                          >
                            <ListItemText primary={subItem.menuItemDesc} />
                          </ListItemButton>
                        ))}
                      </List>
                    </Collapse>
                  )}
                </div>
              );
            })}
          </List>
        </Drawer>

        {/* Content Area */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            width: { 
              xs: '100%',
              lg: `calc(100% - ${sidebarCollapsed ? collapsedWidth : drawerWidth}px)`
            },
            marginLeft: {
              xs: 0,
              lg: `${sidebarCollapsed ? collapsedWidth : drawerWidth}px`
            },
            transition: theme.transitions.create(['width', 'margin'], {
              easing: theme.transitions.easing.sharp,
              duration: theme.transitions.duration.leavingScreen,
            }),
            height: 'calc(100vh - 64px)',
            overflow: 'auto'
          }}
        >
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="setup" element={<Setup />}>
              <Route index element={<div>Select a setup option from the menu</div>} />
              <Route path="user-maintenance" element={<UserMaintanceComponent />} />
              <Route path="user-group-maintenance" element={<UserGroupMaintanceComponent />} />
              <Route path="menu-maintenance" element={<MenuMaintanceComponent />} />
              <Route path="menu-access-control" element={<MenuAccessControlComponent />} />
              <Route path="system-parameters" element={<SystemParametersComponent />} />
              <Route path="access-type" element={<AccessTypeComponent />} />
              <Route path="api-registry" element={<ApiRegistery />} />
              <Route path="token-registry" element={<TokenRegistery />} />
              <Route path="document-sequence" element={<SequenceGenerator />} />
              <Route path="sub-menu-maintenance/:menuItemId" element={<SubMenuMaintenance/>} />
            </Route>
            <Route path="reports" element={<Report/>} />
            <Route path="user-report" element={<ReportBuilderSQL/>} />
            <Route path="reportbuild2all" element={<ReportBuild2All />} />
            <Route path="ReportBuild2" element={<ReportBuild2 />} />
            <Route path="report-query" element={<ReportQuery />} />
            <Route path="about" element={<About/>} />
            <Route path="profile" element={<Profile/>} />
            <Route path="dashboard-runner-all" element={<DashboardRunnerAll/>}/>
            <Route path="dashboard-new-all" element={<DashboardNewAll/>}/>
            <Route path="dashboard-new-add" element={<DashboardNewAdd/>}/>
            <Route path="dashboard-new-edit/:id" element={<DashboardNewEdit/>}/> 
            <Route path="edit-new-dash/:id" element={<EditNewDash/>}/>
            <Route path="dashrunner/:id" element={<DashboardRunner/>}/>
            <Route path="error404" element={<Error404 />} />

            <Route path="*" element={<Navigate to="/error404" replace />} />
          </Routes>
        </Box>
      </div>
    </div>
  );
};

export default Dashboard;
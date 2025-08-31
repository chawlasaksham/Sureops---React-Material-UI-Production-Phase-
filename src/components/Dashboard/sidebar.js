import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Collapse,
  IconButton,
  Tooltip,
  Divider,
} from "@mui/material";
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ExpandLess,
  ExpandMore,
} from "@mui/icons-material";
import {
  Storage as DatabaseIcon,
  Error as ExclamationCircleIcon,
  Circle as CircleIcon,
} from "@mui/icons-material";
import { fetchMenuItems, getSubmenuItems } from "../../APIServices/MenuMaintenanceAPI";

const Sidebar = (props) => {
  const [collapsed, setCollapsed] = useState(true);
  const [menuItems, setMenuItems] = useState([]);
  const [subMenuItems, setSubMenuItems] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openSubmenus, setOpenSubmenus] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const loadMenuData = async () => {
      try {
        const mainMenuItems = await fetchMenuItems();
        setMenuItems(mainMenuItems);
        
        const subMenuPromises = mainMenuItems.map(item => 
          getSubmenuItems(item.menuItemId)
            .then(subItems => subItems || [])
            .catch(() => [])
        );
        
        const subMenus = await Promise.all(subMenuPromises);
        const subMenuMap = {};
        mainMenuItems.forEach((item, index) => {
          subMenuMap[item.menuItemId] = subMenus[index];
        });
        setSubMenuItems(subMenuMap);
      } catch (err) {
        console.error("Failed to load menu data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadMenuData();
  }, []);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
    props.onSidebarToggle?.(!collapsed);
  };

  const toggleSubmenu = (menuItemId) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [menuItemId]: !prev[menuItemId]
    }));
  };

  const validatePath = (path) => {
    if (!path || path === "#" || path === "null" || path === "undefined") {
      return false;
    }
    return true;
  };

  const safeNavigate = (path) => {
    if (!validatePath(path)) {
      navigate("/admin/error404");
      return;
    }

    // Ensure path starts with /admin/
    const adminPath = path.startsWith("/admin/") ? path : `/admin/${path.replace(/^\//, '')}`;
    
    try {
      navigate(adminPath);
    } catch (error) {
      console.error(`Navigation failed:`, error);
      navigate("/admin/error404");
    }
  };

  const getIconComponent = (iconName) => {
    switch (iconName) {
      case "fa-database": return <DatabaseIcon />;
      case "fa-exclamation-circle": return <ExclamationCircleIcon />;
      default: return <CircleIcon />;
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: collapsed ? 56 : 220,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: collapsed ? 56 : 220,
          boxSizing: 'border-box',
          backgroundColor: '#e8e8e8',
        },
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px' }}>
        <Tooltip title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <IconButton onClick={toggleSidebar}>
            {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </Tooltip>
      </div>
      <Divider />
      
      <List>
        {menuItems.map((menuItem) => {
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
                      safeNavigate(menuItem.main_menu_action_name);
                    }
                  }}
                  sx={{
                    minHeight: 48,
                    justifyContent: collapsed ? 'center' : 'initial',
                    px: 2.5,
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      mr: collapsed ? 'auto' : 3,
                      justifyContent: 'center',
                    }}
                  >
                    {getIconComponent(menuItem.main_menu_icon_name)}
                  </ListItemIcon>
                  {!collapsed && (
                    <>
                      <ListItemText primary={menuItem.menuItemDesc} />
                      {hasSubItems && (
                        openSubmenus[menuItem.menuItemId] ? <ExpandLess /> : <ExpandMore />
                      )}
                    </>
                  )}
                </ListItemButton>
              </ListItem>
              
              {hasSubItems && !collapsed && (
                <Collapse in={openSubmenus[menuItem.menuItemId]} timeout="auto" unmountOnExit>
                  <List component="div" disablePadding>
                    {subItems.map((subItem) => (
                      <ListItemButton
                        key={subItem.menuItemId}
                        onClick={() => safeNavigate(subItem.main_menu_action_name)}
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
  );
};

Sidebar.defaultProps = {
  logo: {},
};

Sidebar.propTypes = {
  logo: PropTypes.object,
  onSidebarToggle: PropTypes.func,
};

export default Sidebar;
import React, { useState } from "react";
import { Menu, Skeleton, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";
import { pgRoutes } from "../../constants";

const { Text } = Typography;
const { SubMenu } = Menu;

export const AppSidebar = (props) => {
  const location = useLocation();
  const { profileLoading, profile, selectedBrand, onClose } = props;
  const [hoveredItem, setHoveredItem] = useState(null);

  const brandColor = selectedBrand?.primaryColor || "#1890ff";

  const renderNavItems = () => (data, index) => {
    // Check if this item has children (submenu)
    if (data.children && data.children.length > 0) {
      const isAnyChildActive = data.children.some(
        (child) => location.pathname === child.path
      );
      return (
        <SubMenu
          key={data.path}
          icon={data.icon}
          title={data.name}
          style={{
            borderRadius: "8px",
            margin: "4px 8px",
          }}
          className={isAnyChildActive ? "submenu-active" : ""}
        >
          {data.children.map((child) => {
            const isChildActive = location.pathname === child.path;
            return (
              <Menu.Item
                key={child.path}
                icon={child.icon}
                className={`sidebar-menu-item ${isChildActive ? "active" : ""}`}
                style={{
                  borderRadius: "8px",
                  margin: "4px 8px",
                  transition: "all 0.3s ease",
                  background: isChildActive ? brandColor : "transparent",
                  color: isChildActive ? "#fff" : "#666",
                  border: "none",
                }}
              >
                <Link
                  to={child.path}
                  onClick={onClose}
                  style={{
                    color: isChildActive ? "#fff" : "#666",
                    textDecoration: "none",
                    fontWeight: isChildActive ? 500 : 400,
                  }}
                >
                  {child.name}
                </Link>
              </Menu.Item>
            );
          })}
        </SubMenu>
      );
    }

    const isActive = location.pathname === data.path;
    return (
      <React.Fragment key={"f-" + data.path}>
        <Menu.Item
          key={data.path}
          icon={data.icon}
          className={`sidebar-menu-item ${isActive ? "active" : ""}`}
          style={{
            borderRadius: "8px",
            margin: "4px 8px",
            transition: "all 0.3s ease",
            background: isActive ? brandColor : "transparent",
            color: isActive ? "#fff" : "#666",
            border: "none",
          }}
          onMouseEnter={() => setHoveredItem(data.path)}
          onMouseLeave={() => setHoveredItem(null)}
        >
          <Link
            to={data.path}
            onClick={onClose}
            style={{
              color: isActive ? "#fff" : "#666",
              textDecoration: "none",
              fontWeight: isActive ? 500 : 400,
            }}
          >
            {data.name}
          </Link>
        </Menu.Item>
      </React.Fragment>
    );
  };

  const renderMenuLoading = () => {
    return (
      <>
        <Menu.Item key={1}>
          <Skeleton active={true} />
        </Menu.Item>
        <Menu.Item key={2}>
          <Skeleton active={true} />
        </Menu.Item>
        <Menu.Item key={3}>
          <Skeleton active={true} />
        </Menu.Item>
        <Menu.Item key={4}>
          <Skeleton active={true} />
        </Menu.Item>
      </>
    );
  };
  return (
    <>
      <Menu
        className="sidebar-menu"
        mode="inline"
        selectedKeys={[location.pathname]}
        style={{
          border: "none",
          background: "transparent",
          height: "calc(100vh - 60px)",
          overflow: "hidden",
        }}
      >
        {profileLoading
          ? renderMenuLoading()
          : pgRoutes(profile && profile.roleCode, selectedBrand).map(
              renderNavItems()
            )}
      </Menu>
      
      <div style={{ position: "absolute", bottom: 0, width: "100%", padding: "16px", borderTop: "1px solid #f0f0f0" }}>
        <Text type="secondary" style={{ fontSize: "12px", textAlign: "center", display: "block" }}>
          © {new Date().getFullYear()} Booking App
        </Text>
      </div>
    </>
  );
};

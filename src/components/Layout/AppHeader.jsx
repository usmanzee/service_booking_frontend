import React, { useState, useEffect } from "react";
import {
  Row,
  Col,
  Layout,
  Drawer,
  Dropdown,
  Button,
  Avatar,
  Skeleton,
  Space,
  Badge,
  Tooltip,
  Typography,
} from "antd";
import {
  MenuOutlined,
  LogoutOutlined,
  UserOutlined,
  DownOutlined,
  BellOutlined,
  SettingOutlined,
} from "@ant-design/icons";
import { AppSidebar } from "./AppSidebar";
import "./header.css";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { logoutClickAction, setSelectedBrand } from "../../redux/actions";
import userImage from "../../assets/images/user.png";

const { Text } = Typography;

const { Header } = Layout;

export const AppHeader = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [visible, setVisible] = useState(false);
  const [selectedBrandLogo, setSelectedBrandLogo] = useState(null);

  const profileLoading = useSelector((state) => state.profile.loading);
  const profile = useSelector((state) => state.profile.data);
  const selectedBrand = useSelector((state) => state.profile.selectedBrand);

  const updateLogo = (brand) => {
    try {
      const appLogo = require(`../../assets/images/${brand.logoName}`);
      setSelectedBrandLogo(appLogo);
    } catch (e) {
      setSelectedBrandLogo(null);
    }
  };

  // Handle brandCode from URL or fallback
  useEffect(() => {
    if (profile && profile.brands?.length) {
      const params = new URLSearchParams(location.search);
      const brandCodeFromUrl = params.get("brandCode");

      let brandToSelect = profile.brands.find(
        (b) => b.brandCode.toLowerCase() === brandCodeFromUrl?.toLowerCase()
      );

      // Fallback to first brand
      if (!brandToSelect) {
        brandToSelect = profile.brands[0];
      }

      // Set brand if not already selected
      if (
        !selectedBrand ||
        selectedBrand.brandCode !== brandToSelect.brandCode
      ) {
        dispatch(setSelectedBrand(brandToSelect));
        updateLogo(brandToSelect);
      }

      // Always update brandCode in URL
      if (brandCodeFromUrl !== brandToSelect.brandCode) {
        params.set("brandCode", brandToSelect.brandCode);
        navigate({ search: params.toString() }, { replace: true });
      }
    }
  }, [profile, location.search]);

  // Dropdown brand change
  const handleBrandChange = (brand) => {
    dispatch(setSelectedBrand(brand));
    updateLogo(brand);

    const params = new URLSearchParams(location.search);
    params.set("brandCode", brand.brandCode);
    navigate({ search: params.toString() }, { replace: true });
  };

  const brandColor = selectedBrand?.primaryColor || "#1890ff";

  // Set CSS variables for dynamic brand colors
  useEffect(() => {
    if (brandColor) {
      const rgb = brandColor
        .replace("#", "")
        .match(/.{2}/g)
        ?.map((hex) => parseInt(hex, 16))
        .join(", ");
      document.documentElement.style.setProperty("--brand-color", brandColor);
      document.documentElement.style.setProperty(
        "--brand-color-rgb",
        rgb || "24, 144, 255"
      );
      document.documentElement.style.setProperty(
        "--brand-color-dark",
        `${brandColor}cc`
      );
    }
  }, [brandColor]);

  const userMenu = [
    {
      label: (
        <div style={{ padding: "8px 0" }}>
          <Text strong>
            {profileLoading ? "Loading..." : profile?.userName}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: "12px" }}>
            {profile?.roleCode || "User"}
          </Text>
        </div>
      ),
      key: "1",
      icon: <UserOutlined style={{ fontSize: "16px", color: brandColor }} />,
    },
    {
      label: "Logout",
      key: "2",
      icon: <LogoutOutlined style={{ fontSize: "14px", color: "#ff4d4f" }} />,
      onClick: () => dispatch(logoutClickAction(navigate)),
    },
  ];

  const brandMenu = {
    items: profile?.brands.map((brand) => ({
      key: brand.brandCode,
      label: (
        <Row align="middle" gutter={8} style={{ padding: "4px 0" }}>
          <Col>
            <Avatar
              size="small"
              style={{
                backgroundColor:
                  brand.brandCode === selectedBrand?.brandCode
                    ? brandColor
                    : "#f0f0f0",
                color:
                  brand.brandCode === selectedBrand?.brandCode
                    ? "#fff"
                    : "#666",
              }}
            >
              {brand.brandName.charAt(0)}
            </Avatar>
          </Col>
          <Col>
            <Text strong={brand.brandCode === selectedBrand?.brandCode}>
              {brand.brandName}
            </Text>
          </Col>
        </Row>
      ),
      onClick: () => handleBrandChange(brand),
    })),
  };

  return (
    <Header
      className="header"
      style={{ position: "sticky", top: 0, zIndex: 1000 }}
    >
      <Row justify="space-between" className="header-menu" align="middle">
        <Space size="middle" style={{ columnGap: "10px" }}>
          <Col>
            <Tooltip title="Open Menu">
              <Button
                className="menu-button"
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setVisible(true)}
                style={{
                  borderRadius: "8px",
                  transition: "all 0.3s ease",
                }}
              />
            </Tooltip>
          </Col>

          {profile?.brands?.length > 1 && selectedBrand && (
            <Col>
              <Dropdown
                menu={brandMenu}
                trigger={["click"]}
                placement="bottomLeft"
              >
                <Button
                  type="text"
                  className="brand-selector"
                  style={{
                    padding: "8px 16px",
                    borderRadius: "8px",
                    border: "1px solid #d9d9d9",
                    transition: "all 0.3s ease",
                  }}
                >
                  <Row align="middle">
                    <Col style={{ fontWeight: 500, color: brandColor }}>
                      {selectedBrand.brandName}
                    </Col>
                    <Col>
                      <DownOutlined style={{ marginLeft: 8, fontSize: 10 }} />
                    </Col>
                  </Row>
                </Button>
              </Dropdown>
            </Col>
          )}
        </Space>

        <Space size="middle">
          <Dropdown
            menu={{ items: userMenu }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <Button
              type="text"
              className="user-profile"
              style={{
                padding: "4px 12px",
                borderRadius: "8px",
                transition: "all 0.3s ease",
              }}
            >
              <Row align="middle">
                <Col>
                  <Avatar
                    src={userImage}
                    size={32}
                    style={{
                      border: `2px solid ${brandColor}`,
                      transition: "all 0.3s ease",
                    }}
                  />
                </Col>
                <Col style={{ marginLeft: 8 }}>
                  <Text strong style={{ fontSize: "14px" }}>
                    {profileLoading ? "Loading..." : profile?.userName}
                  </Text>
                </Col>
                <Col>
                  <DownOutlined style={{ marginLeft: 6, fontSize: 10 }} />
                </Col>
              </Row>
            </Button>
          </Dropdown>
        </Space>
      </Row>

      <Drawer
        title={
          <Row align="middle" gutter={12}>
            {selectedBrandLogo && (
              <Col>
                <Avatar
                  src={selectedBrandLogo}
                  size={32}
                  shape="square"
                  style={{ borderRadius: "6px" }}
                />
              </Col>
            )}
            <Col>
              <Text strong style={{ fontSize: "16px", color: "#fff" }}>
                Booking App
              </Text>
            </Col>
          </Row>
        }
        placement="left"
        onClose={() => setVisible(false)}
        open={visible}
        width={280}
        styles={{
          body: { padding: 0 },
          header: {
            borderBottom: "1px solid #f0f0f0",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          },
        }}
      >
        <AppSidebar
          profileLoading={profileLoading}
          profile={profile}
          selectedBrand={selectedBrand}
          onClose={() => setVisible(false)}
        />
      </Drawer>
    </Header>
  );
};

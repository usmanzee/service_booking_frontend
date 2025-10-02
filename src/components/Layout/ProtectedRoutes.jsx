import { Row, Col, Layout, Divider, Typography, Avatar, Spin } from "antd";
import { Navigate, Outlet, useNavigate } from "react-router-dom";
import { AppSidebar, AppFooter, AppHeader } from "../../components";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { getProfileAction } from "../../redux/actions";

const { Title } = Typography;
const { Sider, Content } = Layout;

const ProtectedRoutes = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem("token") ? true : false;
  const [selectedBrandLogo, setSelectedBrandLogo] = useState(null);
  const profileLoading = useSelector((state) => state.profile.loading);
  const profile = useSelector((state) => state.profile.data);
  const selectedBrand = useSelector((state) => state.profile.selectedBrand);

  const { loading: spinning } = useSelector((state) => state.screenLoader);

  useEffect(() => {
    if (selectedBrand?.logoName) {
      try {
        const logo = require(`../../assets/images/${selectedBrand.logoName}`);
        setSelectedBrandLogo(logo);
      } catch (e) {
        console.warn("Logo not found:", selectedBrand.logoName);
        setSelectedBrandLogo(null);
      }
    }
  }, [selectedBrand]);

  useEffect(() => {
    if (isAuthenticated && !profile) {
      console.log("isAuthenticated");
      dispatch(getProfileAction(navigate));
    }
  }, [dispatch, isAuthenticated, profile]);

  return isAuthenticated === true ? (
    <Layout hasSider>
      <Sider
        style={{
          // overflow: "auto",
          height: "100vh",
          position: "sticky",
          left: 0,
          top: 0,
          bottom: 0,
          // background: "linear-gradient(180deg, #f8f9fa 0%, #e9ecef 100%)",
          boxShadow: "4px 0 20px rgba(0,0,0,0.08)",
          borderRight: "1px solid rgba(0,0,0,0.06)",
        }}
        breakpoint={"lg"}
        theme="light"
        collapsedWidth={0}
        trigger={null}
      >
        <Row
          style={{
            marginTop: "16px",
            alignItems: "center",
            padding: "0 16px",
            marginBottom: "8px",
          }}
          justify="center"
        >
          <Col>
            <Avatar
              size={50}
              shape="square"
              src={selectedBrandLogo}
              style={{
                borderRadius: "12px",
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                border: "2px solid #fff",
              }}
            />
          </Col>
          <Col>
            <Title
              level={5}
              style={{
                marginTop: "12px",
                marginLeft: "8px",
                background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                fontWeight: 600,
              }}
            >
              Booking App
            </Title>
          </Col>
        </Row>
        <Divider
          style={{ margin: "16px 0px", borderColor: "rgba(0,0,0,0.1)" }}
        />
        <AppSidebar
          profileLoading={profileLoading}
          profile={profile}
          selectedBrand={selectedBrand}
        />
      </Sider>
      <Layout>
        <AppHeader />
        {/* <Spin tip="Loading..." spinning={spinning}> */}
        <Content>
          <div
            style={{
              height: "100%",
              margin: "8px",
            }}
          >
            <Outlet />
          </div>
        </Content>
        {/* </Spin> */}
        <AppFooter />
      </Layout>
    </Layout>
  ) : (
    <Navigate to="/unauthorized" replace />
  );
};
export default ProtectedRoutes;

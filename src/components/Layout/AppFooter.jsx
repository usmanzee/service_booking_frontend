import React from "react";
import { Layout, Typography, Space, Divider } from "antd";
import { HeartFilled } from "@ant-design/icons";

const { Footer } = Layout;
const { Text } = Typography;

export const AppFooter = () => {
  return (
    <Footer
      style={{
        textAlign: "center",
        bottom: "0",
        background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)",
        borderTop: "1px solid rgba(0,0,0,0.06)",
        padding: "16px 24px",
        margin: "8px 8px 0",
        borderRadius: "0 0 12px 12px",
      }}
    >
      <Space split={<Divider type="vertical" />}>
        <Text type="secondary" style={{ fontSize: "12px" }}>
          Copyright © {new Date().getFullYear()}
        </Text>
        <Text type="secondary" style={{ fontSize: "12px" }}>
          Version 1.0.0
        </Text>
      </Space>
    </Footer>
  );
};

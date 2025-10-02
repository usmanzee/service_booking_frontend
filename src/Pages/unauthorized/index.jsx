import { Layout, Result, Button, Card, Typography } from "antd";

const { Footer, Content } = Layout;
const { Text } = Typography;

const redirectUrl = process.env.REACT_APP_AUTH_REROUTE_URL;

const handleRedirect = () => {
  if (redirectUrl) {
    window.location.href = redirectUrl;
  } else {
    console.error("REDIRECT_URL is not defined in the .env file");
  }
};

const Unauthorized = () => {
  const errorMessage = redirectUrl
    ? ""
    : "Authentication redirect URL is not configured.";

  return (
    <Layout style={{ minHeight: "100vh", background: "#f0f2f5" }}>
      <Content
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "24px",
        }}
      >
        <Card
          style={{
            maxWidth: "500px",
            width: "100%",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
            animation: "fadeIn 0.5s ease-in-out",
          }}
          styles={{
            body: {
              padding: "32px",
              textAlign: "center",
            },
          }}
        >
          <Result
            status="403"
            title="Authentication Failed"
            subTitle={
              <>
                <p>Your login attempt failed (401 Unauthorized).</p>
                <p>Please click below to try logging in again.</p>
                <p>
                  <Text strong>
                    For assistance, contact IT support at{" "}
                    <a
                      href="mailto:ITSupportDesk@ali-sons.com"
                      aria-label="Contact IT support"
                    >
                      ITSupportDesk@ali-sons.com
                    </a>
                    .
                  </Text>
                </p>
                {errorMessage && (
                  <p>
                    <Text type="danger">{errorMessage}</Text>
                  </p>
                )}
              </>
            }
            extra={
              <Button
                type="primary"
                onClick={handleRedirect}
                aria-label="Retry login"
              >
                Retry Login
              </Button>
            }
          />
        </Card>
      </Content>
      <Footer
        style={{
          textAlign: "center",
          background: "#fff",
          borderTop: "1px solid #e8e8e8",
          padding: "16px",
        }}
      >
        <Text type="secondary">Copyright © {new Date().getFullYear()}</Text>
      </Footer>
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </Layout>
  );
};

export default Unauthorized;

import { useState, useEffect, useRef } from "react";
import {
  Card,
  Input,
  Button,
  Typography,
  Result,
  Descriptions,
  Spin,
  Alert,
  Space,
  message,
  Checkbox,
} from "antd";
import { CarOutlined, CheckCircleFilled } from "@ant-design/icons";
import SignatureCanvas from "react-signature-canvas";
import { useSearchParams } from "react-router-dom";
import { baseUrl } from "../../api/config";
import dayjs from "dayjs";
import "./styles.css";

const { Title, Text, Paragraph } = Typography;

// Session storage key
const SESSION_KEY = "recovery_auth_session";
const SESSION_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

const PublicRecoveryPage = () => {
  const [searchParams] = useSearchParams();
  // Clean token - remove any extra query params that might be appended
  const rawToken = searchParams.get("recoveryToken");
  const token = rawToken ? rawToken.split("?")[0] : null;

  // Steps: 0 = Phone Validation, 1 = OTP Verification, 2 = Recovery Details, 3 = Signature, 4 = Complete
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Form states
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [recoveryDetails, setRecoveryDetails] = useState(null);
  const [signedByName, setSignedByName] = useState("");
  const [mobileHint, setMobileHint] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Signature ref
  const signatureRef = useRef(null);

  // Token validation state
  const [tokenValid, setTokenValid] = useState(null);
  const [tokenChecking, setTokenChecking] = useState(true);

  const apiUrl = baseUrl();

  // Check for existing session on mount
  useEffect(() => {
    const checkSession = () => {
      const session = localStorage.getItem(SESSION_KEY);
      if (session) {
        try {
          const { token: sessionToken, expiresAt } = JSON.parse(session);
          if (sessionToken === token && new Date(expiresAt) > new Date()) {
            // Session is valid, skip to recovery details
            setCurrentStep(2);
            fetchRecoveryDetails();
            return true;
          } else {
            // Session expired, clear it
            localStorage.removeItem(SESSION_KEY);
          }
        } catch (e) {
          localStorage.removeItem(SESSION_KEY);
        }
      }
      return false;
    };

    const validateToken = async () => {
      if (!token) {
        setTokenValid(false);
        setTokenChecking(false);
        return;
      }

      // Check existing session first
      if (checkSession()) {
        setTokenValid(true);
        setTokenChecking(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}/api/public/recovery/validate-token/${token}`,
        );
        const data = await response.json();
        const tokenData = data.data;
        setTokenValid(tokenData?.isValid || false);
        if (tokenData?.mobileHint) {
          setMobileHint(tokenData.mobileHint);
        }
        // If already signed, skip to complete step
        if (tokenData?.isSigned) {
          setCurrentStep(4);
          // Set recovery details with signed info
          setRecoveryDetails({
            isSigned: true,
            signedAt: tokenData.signedAt,
            signedByName: tokenData.signedByName,
          });
        }
      } catch (err) {
        setTokenValid(false);
      } finally {
        setTokenChecking(false);
      }
    };

    validateToken();
  }, [token, apiUrl]);

  // Save session to localStorage
  const saveSession = () => {
    const session = {
      token,
      expiresAt: new Date(Date.now() + SESSION_DURATION).toISOString(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  };

  // Fetch recovery details
  const fetchRecoveryDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `${apiUrl}/api/public/recovery/details/${token}`,
      );
      const data = await response.json();

      if (response.ok) {
        setRecoveryDetails(data);
        // Set default customer name for signature
        if (data.customerName && !signedByName) {
          setSignedByName(data.customerName);
        }
        // If already signed, go to complete step
        if (data.isSigned) {
          setCurrentStep(4);
        }
      } else {
        setError(data.message || "Failed to fetch recovery details");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Validate phone number
  const handlePhoneValidation = async () => {
    const cleanedPhone = phoneNumber.replace(/\D/g, "");
    if (cleanedPhone.length < 9) {
      message.error("Please enter a valid phone number");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${apiUrl}/api/public/recovery/validate-phone`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, phoneNumber: cleanedPhone }),
        },
      );
      const data = await response.json();

      if (response.ok && data.data?.success) {
        message.success("OTP sent to your phone number");
        setCurrentStep(1);
      } else {
        setError(data.message || "Phone number does not match our records");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleOtpVerification = async () => {
    if (otp.length !== 4) {
      message.error("Please enter the 4-digit OTP");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${apiUrl}/api/public/recovery/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, otp }),
      });
      const data = await response.json();

      if (response.ok && data.data?.success) {
        message.success("Verification successful");
        saveSession();
        setCurrentStep(2);
        fetchRecoveryDetails();
      } else {
        setError(data.message || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Proceed to signature
  const handleProceedToSignature = () => {
    setCurrentStep(3);
  };

  // Step 4: Save signature
  const handleSaveSignature = async () => {
    if (signatureRef.current.isEmpty()) {
      message.error("Please provide your signature");
      return;
    }

    if (!signedByName.trim()) {
      message.error("Please enter your name");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const signatureData = signatureRef.current.toDataURL("image/png");

      const response = await fetch(`${apiUrl}/api/public/recovery/signature`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          signatureData,
          signedByName: signedByName.trim(),
          termsAccepted: termsAccepted,
        }),
      });
      const data = await response.json();

      if (response.ok && data.data?.success) {
        message.success("Signature saved successfully");
        setCurrentStep(4);
        localStorage.removeItem(SESSION_KEY);
      } else {
        setError(data.message || "Failed to save signature");
      }
    } catch (err) {
      setError("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  // Clear signature
  const handleClearSignature = () => {
    if (signatureRef.current) {
      signatureRef.current.clear();
    }
  };

  // Render loading state
  if (tokenChecking) {
    return (
      <div className="public-recovery-container">
        <Card className="public-recovery-card">
          <div className="loading-container">
            <Spin size="large" />
            <Paragraph className="loading-text">
              Validating your recovery link...
            </Paragraph>
          </div>
        </Card>
      </div>
    );
  }

  // Render invalid token state
  if (!tokenValid) {
    return (
      <div className="public-recovery-container">
        <Card className="public-recovery-card">
          <Result
            status="error"
            title="Invalid or Expired Link"
            subTitle="This recovery authorization link is invalid or has expired. Please contact the service center for assistance."
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="public-recovery-container">
      <Card className="public-recovery-card">
        {/* Header */}
        <div className="page-header">
          <CarOutlined className="header-icon" />
          <Title level={4} className="header-title">
            Vehicle Recovery Authorization
          </Title>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
            className="error-alert"
          />
        )}

        <Spin spinning={loading}>
          {/* Step 0: Phone Validation */}
          {currentStep === 0 && (
            <div className="step-content">
              <div className="instruction-box">
                <Title level={5}>Verify Your Identity</Title>
                <Paragraph className="instruction-text">
                  To access your vehicle recovery details, please enter your
                  registered phone number
                  {mobileHint && (
                    <span className="mobile-hint">
                      {" "}
                      ending with <strong>{mobileHint}</strong>
                    </span>
                  )}
                </Paragraph>
              </div>

              <div className="input-group">
                <Text className="input-label">Phone Number</Text>
                <Input
                  size="large"
                  addonBefore="+971"
                  placeholder="5X XXX XXXX"
                  value={phoneNumber}
                  onChange={(e) =>
                    setPhoneNumber(e.target.value.replace(/[^0-9\s]/g, ""))
                  }
                  className="phone-input"
                  onPressEnter={handlePhoneValidation}
                  maxLength={12}
                />
              </div>

              <Button
                type="primary"
                size="large"
                block
                onClick={handlePhoneValidation}
                disabled={phoneNumber.replace(/\D/g, "").length < 9}
                className="action-button"
              >
                Send Verification Code
              </Button>
            </div>
          )}

          {/* Step 1: OTP Verification */}
          {currentStep === 1 && (
            <div className="step-content">
              <div className="instruction-box">
                <Title level={5}>Enter Verification Code</Title>
                <Paragraph className="instruction-text">
                  We've sent a 4-digit verification code to your phone number.
                  Please enter it below.
                </Paragraph>
              </div>

              <div className="input-group">
                <Text className="input-label">Verification Code</Text>
                <Input
                  size="large"
                  placeholder="Enter 4-digit code"
                  maxLength={4}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="otp-input"
                  onPressEnter={handleOtpVerification}
                />
              </div>

              <Space
                direction="vertical"
                size="middle"
                className="button-group"
              >
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleOtpVerification}
                  disabled={otp.length !== 4}
                  className="action-button"
                >
                  Verify Code
                </Button>
                <Button
                  size="large"
                  block
                  onClick={() => {
                    setCurrentStep(0);
                    setOtp("");
                  }}
                >
                  Back
                </Button>
              </Space>
            </div>
          )}

          {/* Step 2: Recovery Details */}
          {currentStep === 2 && recoveryDetails && (
            <div className="step-content">
              {recoveryDetails.isSigned ? (
                <div className="instruction-box success-box">
                  <CheckCircleFilled className="success-icon" />
                  <Title level={5}>Already Authorized</Title>
                  <Paragraph className="instruction-text">
                    Great news! You have already signed and authorized this
                    vehicle recovery request. Your authorization was completed
                    on {dayjs(recoveryDetails.signedAt).format("DD MMM YYYY")}{" "}
                    at {dayjs(recoveryDetails.signedAt).format("hh:mm A")}.
                  </Paragraph>
                  <Paragraph className="instruction-text">
                    No further action is required from your side. The recovery
                    process will proceed as scheduled.
                  </Paragraph>
                </div>
              ) : (
                <>
                  <div className="instruction-box success-box">
                    <CheckCircleFilled className="success-icon" />
                    <Title level={5} style={{ marginTop: "4px" }}>
                      Verification Successful
                    </Title>
                    <Paragraph
                      className="instruction-text"
                      style={{ marginTop: "4px" }}
                    >
                      Please review your recovery details below and proceed to
                      sign.
                    </Paragraph>
                    <Paragraph
                      style={{
                        marginBottom: 0,
                        marginTop: 12,
                        fontSize: "14px",
                        color: "#1890ff",
                      }}
                    >
                      <strong>Important:</strong> This vehicle recovery service
                      is provided by a third-party recovery company. We act as
                      an intermediary and are not liable for any damage during
                      the recovery process.
                    </Paragraph>
                  </div>

                  <div className="details-section">
                    <Descriptions
                      bordered
                      column={1}
                      size="small"
                      className="recovery-details"
                    >
                      <Descriptions.Item label="Recovery Type">
                        <Text strong style={{ textTransform: "capitalize" }}>
                          {recoveryDetails.recoveryType}
                        </Text>
                      </Descriptions.Item>
                      <Descriptions.Item label="Recovery Company">
                        {recoveryDetails.recoveryCompanyName}
                      </Descriptions.Item>
                      <Descriptions.Item label="Customer">
                        {recoveryDetails.customerName}
                      </Descriptions.Item>
                      <Descriptions.Item label="Vehicle">
                        {recoveryDetails.vehicleBrand}{" "}
                        {recoveryDetails.vehicleModel}
                      </Descriptions.Item>
                      <Descriptions.Item label="Registration No.">
                        {recoveryDetails.vehicleRegNo}
                      </Descriptions.Item>
                      {recoveryDetails.chassisNo && (
                        <Descriptions.Item label="Chassis No.">
                          {recoveryDetails.chassisNo}
                        </Descriptions.Item>
                      )}
                      <Descriptions.Item label="From">
                        {recoveryDetails.pickupLocation}
                      </Descriptions.Item>
                      <Descriptions.Item label="To">
                        {recoveryDetails.dropoffLocation}
                      </Descriptions.Item>
                      <Descriptions.Item label="Scheduled Date">
                        {recoveryDetails.scheduledDate
                          ? dayjs(recoveryDetails.scheduledDate).format(
                              "DD MMM YYYY",
                            )
                          : "-"}
                      </Descriptions.Item>
                    </Descriptions>
                  </div>

                  <div className="terms-section" style={{ marginBottom: 16 }}>
                    <Checkbox
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      style={{ fontSize: "14px" }}
                    >
                      I understand the above notice and authorize the recovery
                      of my vehicle.
                    </Checkbox>
                  </div>

                  <Button
                    type="primary"
                    size="large"
                    block
                    onClick={handleProceedToSignature}
                    disabled={!termsAccepted}
                    className="action-button"
                  >
                    Proceed to Sign
                  </Button>
                </>
              )}
            </div>
          )}

          {/* Step 3: Signature */}
          {currentStep === 3 && (
            <div className="step-content">
              <div className="instruction-box">
                <Title level={5}>Digital Signature</Title>
                <Paragraph className="instruction-text">
                  By signing below, you authorize the vehicle recovery as
                  detailed above.
                </Paragraph>
              </div>

              <div className="input-group">
                <Text className="input-label">Your Full Name</Text>
                <Input
                  size="large"
                  placeholder="Enter your full name"
                  value={signedByName}
                  onChange={(e) => setSignedByName(e.target.value)}
                  className="name-input"
                  maxLength={200}
                />
              </div>

              <div className="input-group">
                <Text className="input-label">Your Signature</Text>
                <div className="signature-wrapper">
                  <SignatureCanvas
                    ref={signatureRef}
                    canvasProps={{
                      className: "signature-canvas",
                    }}
                    backgroundColor="white"
                  />
                </div>
                <Button
                  size="small"
                  onClick={handleClearSignature}
                  className="clear-button"
                >
                  Clear Signature
                </Button>
              </div>

              <Space
                direction="vertical"
                size="middle"
                className="button-group"
              >
                <Button
                  type="primary"
                  size="large"
                  block
                  onClick={handleSaveSignature}
                  className="action-button"
                >
                  Submit Authorization
                </Button>
                <Button size="large" block onClick={() => setCurrentStep(2)}>
                  Back to Details
                </Button>
              </Space>
            </div>
          )}

          {/* Step 4: Complete */}
          {currentStep === 4 && (
            <div className="step-content">
              <Result
                status="success"
                title="Authorization Complete"
                subTitle="Thank you! Your digital signature has been recorded successfully."
                className="success-result"
              />
              {recoveryDetails?.signedAt && (
                <div className="signed-info">
                  <Text type="secondary">
                    Signed on:{" "}
                    {dayjs(recoveryDetails.signedAt).format(
                      "DD MMM YYYY, hh:mm A",
                    )}
                  </Text>
                  {recoveryDetails?.signedByName && <br />}
                  {recoveryDetails?.signedByName && (
                    <Text type="secondary">
                      Signed by: {recoveryDetails.signedByName}
                    </Text>
                  )}
                </div>
              )}
            </div>
          )}
        </Spin>
      </Card>

      <div className="footer-text">
        <Text type="secondary">
          If you have any questions, please contact the service center.
        </Text>
      </div>
    </div>
  );
};

export default PublicRecoveryPage;

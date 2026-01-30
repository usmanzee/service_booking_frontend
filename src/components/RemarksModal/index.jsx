import React from "react";
import { Modal, Button, Typography, Spin, Input } from "antd";
import { FormOutlined } from "@ant-design/icons";

const { Text } = Typography;
const { TextArea } = Input;

export const RemarksModal = ({
  open,
  onCancel,
  onSave,
  bookingId,
  initialRemarks = "",
  loading = false,
}) => {
  const [remarks, setRemarks] = React.useState(initialRemarks || "");

  React.useEffect(() => {
    if (open) {
      setRemarks(initialRemarks || "");
    }
  }, [open, initialRemarks]);

  const handleSave = () => {
    onSave(bookingId, remarks);
  };

  const hasChanges = remarks !== (initialRemarks || "");

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <FormOutlined />
          <span>Edit Remarks/Notes</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      maskClosable={false}
      width={500}
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
          <Button onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="primary"
            onClick={handleSave}
            loading={loading}
            disabled={!hasChanges}
          >
            Save Remarks
          </Button>
        </div>
      }
    >
      <Spin spinning={loading}>
        <div style={{ marginBottom: "12px" }}>
          <Text type="secondary">Booking ID: #{bookingId}</Text>
        </div>
        <TextArea
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          placeholder="Enter remarks or notes..."
          rows={6}
          maxLength={500}
          showCount
          style={{ resize: "none" }}
        />
        <div style={{ marginTop: "8px" }}>
          <Text type="secondary" style={{ fontSize: "12px" }}>
            These remarks will be visible in booking details and print view.
          </Text>
        </div>
      </Spin>
    </Modal>
  );
};

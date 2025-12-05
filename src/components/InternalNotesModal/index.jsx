import React from "react";
import { Modal, Button, Typography, Spin } from "antd";
import { EditOutlined } from "@ant-design/icons";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";

const { Text } = Typography;

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["clean"],
  ],
};

const quillFormats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "color",
  "background",
  "list",
  "bullet",
];

export const InternalNotesModal = ({
  open,
  onCancel,
  onSave,
  bookingId,
  initialNotes = "",
  loading = false,
  themeToken,
}) => {
  const [notes, setNotes] = React.useState(initialNotes || "");

  React.useEffect(() => {
    if (open) {
      setNotes(initialNotes || "");
    }
  }, [open, initialNotes]);

  const handleSave = () => {
    onSave(bookingId, notes);
  };

  // Check if content has actual text (not just empty HTML tags)
  const getTextContent = (html) => {
    if (!html) return "";
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const hasChanges = notes !== (initialNotes || "");
  const hasContent = getTextContent(notes).trim().length > 0;

  return (
    <Modal
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <EditOutlined />
          <span>Edit Internal Notes</span>
        </div>
      }
      open={open}
      onCancel={onCancel}
      maskClosable={false}
      width={600}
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
            Save Notes
          </Button>
        </div>
      }
    >
      <Spin spinning={loading}>
        <div style={{ marginBottom: "12px" }}>
          <Text type="secondary">Booking ID: #{bookingId}</Text>
        </div>
        <div className="internal-notes-editor">
          <ReactQuill
            theme="snow"
            value={notes}
            onChange={setNotes}
            modules={quillModules}
            formats={quillFormats}
            placeholder="Enter internal notes or comments..."
            style={{ minHeight: "200px" }}
          />
        </div>
        <div style={{ marginTop: "8px" }}>
          <Text type="secondary" style={{ fontSize: "12px" }}>
            These notes are for internal use only and will not be visible to customers.
          </Text>
        </div>
      </Spin>
      <style>{`
        .internal-notes-editor .ql-container {
          min-height: 150px;
          font-size: 14px;
        }
        .internal-notes-editor .ql-editor {
          min-height: 150px;
        }
      `}</style>
    </Modal>
  );
};

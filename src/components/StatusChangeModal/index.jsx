import React, { useState, useEffect } from "react";
import { Modal, Button, Select, Spin, Typography, theme } from "antd";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  getBookingSubStatusesByStatusCodeFetch,
  resetBookingSubStatusesByStatusCode,
} from "../../redux/actions";

const { Text } = Typography;

export const StatusChangeModal = ({
  visible,
  onClose,
  appointment,
  newStatusCode,
  bookingStatuses,
  onConfirm,
}) => {
  const { token } = theme.useToken();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { byStatus: subStatusState } = useSelector(
    (state) => state.bookingSubStatuses,
  );
  const { selectedBrand } = useSelector((state) => state.profile);

  const [selectedSubStatusCode, setSelectedSubStatusCode] = useState(null);

  const newStatus = bookingStatuses?.find(
    (status) => status.code === newStatusCode,
  );
  const showSMSOption = newStatus?.sendSms || false;

  useEffect(() => {
    if (visible && newStatusCode && selectedBrand?.brandCode) {
      dispatch(
        getBookingSubStatusesByStatusCodeFetch(
          navigate,
          newStatusCode,
          selectedBrand.brandCode,
        ),
      );
    }
    return () => {
      if (!visible) {
        dispatch(resetBookingSubStatusesByStatusCode());
        setSelectedSubStatusCode(null);
      }
    };
  }, [visible, newStatusCode, selectedBrand?.brandCode, dispatch, navigate]);

  useEffect(() => {
    // Auto-select first sub-status when list is loaded
    if (subStatusState.list?.length > 0 && !selectedSubStatusCode) {
      setSelectedSubStatusCode(subStatusState.list[0].code);
    }
  }, [subStatusState.list, selectedSubStatusCode]);

  const handleClose = () => {
    dispatch(resetBookingSubStatusesByStatusCode());
    setSelectedSubStatusCode(null);
    onClose();
  };

  const handleConfirm = (sendSms) => {
    onConfirm({
      statusCode: newStatusCode,
      subStatusCode:
        subStatusState.list?.length > 0 ? selectedSubStatusCode : null,
      sendSmsToCustomer: sendSms,
      appointment,
    });
    handleClose();
  };

  const hasSubStatuses = subStatusState.list?.length > 0;
  const isSubStatusRequired = hasSubStatuses && !selectedSubStatusCode;

  return (
    <Modal
      open={visible}
      onCancel={handleClose}
      title={
        !showSMSOption
          ? "Update Status"
          : "Update Status & Send SMS Confirmation"
      }
      width={showSMSOption || hasSubStatuses ? "35%" : "25%"}
      footer={null}
      destroyOnClose
    >
      <Spin spinning={subStatusState.loading}>
        <div style={{ marginBottom: 16 }}>
          <Text>
            {!showSMSOption
              ? `Are you sure you want to update the status to "${newStatus?.name || newStatusCode}"?`
              : `Are you sure you want to update the status & notify customer via SMS alert about the new "${newStatus?.name || newStatusCode}" status?`}
          </Text>
        </div>

        {hasSubStatuses && (
          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: "block", marginBottom: 8 }}>
              Sub Status(Reason){" "}
              <span style={{ color: token.colorError }}>*</span>
            </Text>
            <Select
              style={{ width: "100%" }}
              placeholder="Select a sub-status"
              value={selectedSubStatusCode}
              onChange={(value) => setSelectedSubStatusCode(value)}
              options={subStatusState.list.map((subStatus) => ({
                label: subStatus.name,
                value: subStatus.code,
              }))}
            />
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 24,
          }}
        >
          <Button danger type="primary" onClick={handleClose}>
            Cancel
          </Button>

          {showSMSOption && (
            <Button
              type="primary"
              disabled={isSubStatusRequired}
              onClick={() => handleConfirm(true)}
              style={{
                background: token.colorWarningText,
              }}
            >
              Update & Send SMS
            </Button>
          )}

          <Button
            type="default"
            disabled={isSubStatusRequired}
            onClick={() => handleConfirm(false)}
            style={{
              background: token.colorSuccessText,
              color: token.colorWhite,
              borderColor: "transparent",
            }}
          >
            {!showSMSOption ? "Update" : "Only Update"}
          </Button>
        </div>
      </Spin>
    </Modal>
  );
};

export default StatusChangeModal;

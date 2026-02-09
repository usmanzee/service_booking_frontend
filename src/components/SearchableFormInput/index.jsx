import React from "react";
import { Form, Input, Button, Skeleton, Typography } from "antd";

const { Text } = Typography;

/**
 * A reusable searchable form input with loading state and view results link
 * @param {Object} props
 * @param {string} props.name - Form field name
 * @param {string} props.label - Field label text
 * @param {string} props.placeholder - Input placeholder
 * @param {string} props.extra - Extra helper text below input
 * @param {Array} props.rules - Form validation rules
 * @param {boolean} props.required - Whether field is required
 * @param {boolean} props.loading - Loading state for this search
 * @param {boolean} props.disabled - Whether input is disabled
 * @param {number} props.resultsCount - Number of search results found
 * @param {string} props.searchType - Current search type (for conditional display)
 * @param {string} props.expectedSearchType - Expected search type for this field
 * @param {Function} props.onSearch - Search handler function
 * @param {Function} props.onViewResults - Handler to open results modal
 * @param {Function} props.onChange - onChange handler
 * @param {string} props.addonBefore - Input addon before
 * @param {string} props.type - Input type
 * @param {Object} props.count - Character count config
 */
export const SearchableFormInput = ({
  name,
  label,
  placeholder,
  extra,
  rules = [],
  required = true,
  loading = false,
  disabled = false,
  resultsCount = 0,
  searchType,
  expectedSearchType,
  onSearch,
  onViewResults,
  onChange,
  addonBefore,
  type = "text",
  count,
}) => {
  const showLoading = loading && searchType === expectedSearchType;
  const showViewResults = resultsCount > 1 && searchType === expectedSearchType;

  const labelContent = (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Text>{label}</Text>
      <div style={{ marginLeft: "8px" }}>
        {showLoading ? (
          [1, 2, 3].map((i) => (
            <Skeleton.Button
              key={i}
              active={true}
              size="small"
              style={{ marginLeft: "4px" }}
            />
          ))
        ) : showViewResults ? (
          <Button
            style={{ padding: "0px" }}
            type="link"
            onClick={onViewResults}
          >
            View {resultsCount} Customers
          </Button>
        ) : null}
      </div>
    </div>
  );

  const defaultRules = required
    ? [{ required: true, message: `Please input ${label}!` }, ...rules]
    : rules;

  return (
    <Form.Item
      label={labelContent}
      name={name}
      rules={defaultRules}
      extra={extra}
    >
      <Input.Search
        addonBefore={addonBefore}
        type={type}
        placeholder={placeholder}
        count={count}
        loading={showLoading}
        disabled={disabled}
        onChange={onChange}
        onSearch={onSearch}
        onPressEnter={(e) => onSearch(e.target.value)}
      />
    </Form.Item>
  );
};

export default SearchableFormInput;

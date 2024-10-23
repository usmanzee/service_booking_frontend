import React from "react";
import * as Icons from "@ant-design/icons";

export const CustomIcon = ({ type, ...rest }) => {
  // Get the icon component from the `@ant-design/icons` package
  const IconComponent = Icons[type];

  // Check if the icon exists
  if (!IconComponent) {
    console.log(`Icon "${type}" does not exist in "@ant-design/icons".`);
    return null;
  }

  return <IconComponent {...rest} />;
};

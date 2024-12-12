import { createStore, applyMiddleware } from "redux";
import { thunk } from "redux-thunk";
import rootReducer from "./reducer";
import { composeWithDevTools } from "@redux-devtools/extension";

const { REACT_APP_ENV } = process.env;
const middleware = [thunk];

const store = createStore(
  rootReducer,
  REACT_APP_ENV === "dev" || REACT_APP_ENV === "development"
    ? composeWithDevTools(applyMiddleware(...middleware))
    : applyMiddleware(...middleware)
);

export default store;

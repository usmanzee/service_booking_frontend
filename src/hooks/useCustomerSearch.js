import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import types from "../redux/types";
import {
  searchCustomersByMobileRegOrVinNumber,
  getCustomerHistory,
  getCustomersByRegNumber,
  getExistingBookings,
} from "../redux/actions";

/**
 * Custom hook for handling customer search functionality
 * @param {Object} options - Configuration options
 * @param {Object} options.selectedBrand - Currently selected brand
 * @param {Object} options.bookingForm - Ant Design form instance
 * @returns {Object} Search state and handlers
 */
export const useCustomerSearch = ({ selectedBrand, bookingForm }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Redux state selectors
  const { loading: customerLoading, data: customer } = useSelector(
    (state) => state.customerDetail
  );
  const { loading: customersByRegNumberLoading, list: customersByRegNumber } =
    useSelector((state) => state.customersByRegNumber);
  const { loading: customersByMobileOrVinLoading, list: customersByMobileOrVin } =
    useSelector((state) => state.customersByMobileOrVin);
  const { loading: existingBookingsLoading, list: existingBookings } =
    useSelector((state) => state.existingBookings);
  const { loading: customerHistoryLoading, list: customerHistory } =
    useSelector((state) => state.customerHistory);

  // Local state
  const [searchBy, setSearchBy] = useState("");
  const [filteredCustomersByRegNumber, setFilteredCustomersByRegNumber] = useState([]);
  const [filteredCustomersByMobileOrVin, setFilteredCustomersByMobileOrVin] = useState([]);
  const [regNumberCustomersModalOpen, setRegNumberCustomersModalOpen] = useState(false);
  const [mobileOrVinCustomersModalOpen, setMobileOrVinCustomersModalOpen] = useState(false);

  // Reset all search states
  const resetAllSearchStates = useCallback(() => {
    dispatch({ type: types.CUSTOMERS_BY_MOBILE_OR_VIN_RESET });
    dispatch({ type: types.CUSTOMERS_BY_REG_NUMBER_RESET });
    dispatch({ type: types.CUSTOMER_HISTORY_RESET });
    dispatch({ type: types.EXISTING_BOOKINGS_RESET });
    setFilteredCustomersByMobileOrVin([]);
    setFilteredCustomersByRegNumber([]);
    setMobileOrVinCustomersModalOpen(false);
    setRegNumberCustomersModalOpen(false);
  }, [dispatch]);

  // Search by mobile number
  const searchByMobileNumber = useCallback(
    (value) => {
      resetAllSearchStates();
      setSearchBy("MOBILE_NUMBER");
      if (
        bookingForm?.getFieldError("customerMobile")?.length === 0 &&
        value !== ""
      ) {
        dispatch(
          searchCustomersByMobileRegOrVinNumber(navigate, {
            mobileNumber: value,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
    },
    [resetAllSearchStates, bookingForm, dispatch, navigate, selectedBrand]
  );

  // Search by VIN number
  const searchByVinNumber = useCallback(
    (value) => {
      resetAllSearchStates();
      setSearchBy("VIN_NUMBER");
      if (bookingForm?.getFieldError("vinNumber")?.length === 0 && value !== "") {
        dispatch(
          searchCustomersByMobileRegOrVinNumber(navigate, {
            vinNumber: value,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
    },
    [resetAllSearchStates, bookingForm, dispatch, navigate, selectedBrand]
  );

  // Search by registration number
  const searchByRegNumber = useCallback(
    (value) => {
      resetAllSearchStates();
      setSearchBy("REG_NUMBER");
      if (
        bookingForm?.getFieldError("vehicleRegNo")?.length === 0 &&
        value !== ""
      ) {
        dispatch(
          getCustomersByRegNumber(navigate, {
            regNumber: value,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
    },
    [resetAllSearchStates, bookingForm, dispatch, navigate, selectedBrand]
  );

  // Handle customer selection from reg number modal
  const onRegNumberCustomerSelect = useCallback(
    (customerDetails) => {
      dispatch({
        type: types.GET_CUSTOMER_DATA,
        payload: customerDetails,
      });
      dispatch(
        getCustomerHistory(navigate, {
          regNumber: customerDetails.vehicleRegNo,
          brandCode: selectedBrand?.brandCode,
        })
      );
      setRegNumberCustomersModalOpen(false);
    },
    [dispatch, navigate, selectedBrand]
  );

  // Handle customer selection from mobile/VIN modal
  const onMobileOrVinCustomerSelect = useCallback(
    (customerDetails) => {
      dispatch({
        type: types.GET_CUSTOMER_DATA,
        payload: customerDetails,
      });
      if (searchBy === "MOBILE_NUMBER") {
        dispatch(
          getCustomerHistory(navigate, {
            mobileNumber: customerDetails.customerMobile,
            brandCode: selectedBrand?.brandCode,
          })
        );
      } else if (searchBy === "VIN_NUMBER") {
        dispatch(
          getCustomerHistory(navigate, {
            vinNumber: customerDetails.vinNumber,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
      setMobileOrVinCustomersModalOpen(false);
    },
    [dispatch, navigate, selectedBrand, searchBy]
  );

  // Process reg number search results
  useEffect(() => {
    if (customersByRegNumber.length) {
      const result = Object.values(
        customersByRegNumber.reduce(
          (acc, obj) => ({ ...acc, [obj.vehicleRegNo]: obj }),
          {}
        )
      );
      setFilteredCustomersByRegNumber([...result]);
    } else {
      setFilteredCustomersByRegNumber([]);
    }
  }, [customersByRegNumber]);

  // Handle reg number results (single vs multiple)
  useEffect(() => {
    if (filteredCustomersByRegNumber.length === 1) {
      const customer = filteredCustomersByRegNumber[0];
      dispatch({
        type: types.GET_CUSTOMER_DATA,
        payload: customer,
      });
      setRegNumberCustomersModalOpen(false);
      if (customer.vehicleRegNo) {
        dispatch(
          getCustomerHistory(navigate, {
            regNumber: customer.vehicleRegNo,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
    } else if (filteredCustomersByRegNumber.length > 1) {
      setRegNumberCustomersModalOpen(true);
    }
  }, [filteredCustomersByRegNumber, dispatch, navigate, selectedBrand]);

  // Process mobile/VIN search results
  useEffect(() => {
    if (customersByMobileOrVin.length) {
      const dedupeKey = searchBy === "VIN_NUMBER" ? "vinNumber" : "customerMobile";
      const result = Object.values(
        customersByMobileOrVin.reduce(
          (acc, obj) => ({ ...acc, [obj[dedupeKey]]: obj }),
          {}
        )
      );
      setFilteredCustomersByMobileOrVin([...result]);
    } else {
      setFilteredCustomersByMobileOrVin([]);
    }
  }, [customersByMobileOrVin, searchBy]);

  // Handle mobile/VIN results (single vs multiple)
  useEffect(() => {
    if (filteredCustomersByMobileOrVin.length === 1) {
      const customerData = filteredCustomersByMobileOrVin[0];
      dispatch({
        type: types.GET_CUSTOMER_DATA,
        payload: customerData,
      });
      setMobileOrVinCustomersModalOpen(false);

      if (searchBy === "MOBILE_NUMBER" && customerData.customerMobile) {
        dispatch(
          getCustomerHistory(navigate, {
            mobileNumber: customerData.customerMobile,
            brandCode: selectedBrand?.brandCode,
          })
        );
      } else if (searchBy === "VIN_NUMBER" && customerData.vinNumber) {
        dispatch(
          getCustomerHistory(navigate, {
            vinNumber: customerData.vinNumber,
            brandCode: selectedBrand?.brandCode,
          })
        );
      }
    } else if (filteredCustomersByMobileOrVin.length > 1) {
      setMobileOrVinCustomersModalOpen(true);
    }
  }, [filteredCustomersByMobileOrVin, dispatch, searchBy, navigate, selectedBrand]);

  // Fetch existing bookings when customer is selected and has VIN
  useEffect(() => {
    if (customer && customer.vinNumber && selectedBrand) {
      dispatch(
        getExistingBookings(navigate, {
          vinNumber: customer.vinNumber,
          brandCode: selectedBrand?.brandCode,
        })
      );
    }
  }, [customer, selectedBrand, dispatch, navigate]);

  return {
    // State
    customer,
    customerLoading,
    searchBy,
    setSearchBy,

    // Reg number search
    customersByRegNumberLoading,
    filteredCustomersByRegNumber,
    regNumberCustomersModalOpen,
    setRegNumberCustomersModalOpen,

    // Mobile/VIN search
    customersByMobileOrVinLoading,
    filteredCustomersByMobileOrVin,
    mobileOrVinCustomersModalOpen,
    setMobileOrVinCustomersModalOpen,

    // History
    customerHistoryLoading,
    customerHistory,

    // Existing bookings
    existingBookingsLoading,
    existingBookings,

    // Actions
    resetAllSearchStates,
    searchByMobileNumber,
    searchByVinNumber,
    searchByRegNumber,
    onRegNumberCustomerSelect,
    onMobileOrVinCustomerSelect,
  };
};

export default useCustomerSearch;

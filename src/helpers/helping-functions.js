import moment from "moment";
import dayjs from "dayjs";

var isSameOrBefore = require("dayjs/plugin/isSameOrBefore");
var isSameOrAfter = require("dayjs/plugin/isSameOrAfter");

dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

export const asyncForEach = async (array, callback) => {
  for (let index = 0; index < array.length; index++) {
    await callback(array[index], index, array);
  }
};

export const formatValue = (v) => {
  return v ? Math.round(v * 100) / 100 : null;
};

export const toPositive = (v) => {
  if (isNaN(v) || !isFinite(v)) return 0;
  return Number(v) < 0 ? Number(v) * -1 : Number(v);
};

export const safeDivide = (val1, val2) => {
  return !isFinite(val1 / val2) || isNaN(val1 / val2)
    ? 0
    : formatValue(val1 / val2);
};
export const safePercent = (val1, val2) => {
  return !isFinite(val1 / val2) || isNaN(val1 / val2)
    ? 0
    : formatValue((val1 / val2) * 100);
};
export const safeSubtract = (val1, val2) => {
  return isNaN(val1 - val2) ? 0 : formatValue(val1 - val2);
};

export const safeSum = (val1, val2) => {
  let sum = 0;
  if (!isNaN(Number(val1))) {
    sum = sum + val1;
  }
  if (!isNaN(Number(val2))) {
    sum = sum + val2;
  }

  return formatValue(sum);
};

export const getMonthName = (month, isLong = false) => {
  return new Date(2020, month - 1, 1).toLocaleString("en-us", {
    month: isLong ? "long" : "short",
  });
};

export const getAllDaysInMonth = (month, year) =>
  Array.from(
    { length: new Date(year, month, 0).getDate() }, // get next month, zeroth's (previous) day
    (_, i) => new Date(year, month - 1, i + 1) // get current month (0 based index)
  );

export const getDaysInWeek = (date) => {
  const week = [];
  const current = new Date(date); // start from given date

  for (let i = 0; i < 7; i++) {
    week.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return week;
};

export const getDatesForWeek = (weekString) => {
  // Extract year and week number from the input string
  const [year, weekWithSuffix] = weekString.split("-");
  const weekNumber = parseInt(weekWithSuffix, 10);

  // Calculate the start date of the week
  const firstDayOfYear = new Date(year, 0, 1);
  const daysOffset = (weekNumber - 1) * 7;
  const startDate = new Date(
    firstDayOfYear.setDate(firstDayOfYear.getDate() + daysOffset)
  );

  // Adjust to the correct start of the week (Monday)
  const dayOfWeek = startDate.getDay();
  const startOfWeek = new Date(startDate);
  if (dayOfWeek === 0) {
    // If it's Sunday, move to the next Monday
    startOfWeek.setDate(startOfWeek.getDate() + 1);
  } else {
    // Otherwise, adjust to the previous Monday
    startOfWeek.setDate(startOfWeek.getDate() - (dayOfWeek - 1));
  }

  // Generate an array of dates for the week
  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    const currentDate = new Date(startOfWeek);
    currentDate.setDate(startOfWeek.getDate() + i);
    weekDates.push(currentDate.toString());
  }

  return weekDates;
};

export const padTo2Digits = (num) => {
  return num.toString().padStart(2, "0");
};

export const UAEFormatNumber = (
  value,
  minimumFractionDigits = 2,
  maximumFractionDigits = 2
) => {
  // return new Intl.NumberFormat("en-US", {
  return new Intl.NumberFormat("ar-AE", {
    style: "decimal",
    minimumFractionDigits: minimumFractionDigits,
    maximumFractionDigits: maximumFractionDigits,
  }).format(parseFloat(value.replace(/,/g, "")));
};

export const twenty4HourTo12Hour = (value) => {
  return moment(value, "h:mm:ss").format("hh:mm A");
};

export const getTechniciansTotalAvailableTime = (
  numberOfTechnicians,
  percentage = 85,
  isRamadanTime = false
) => {
  const technicianWorkingHours = isRamadanTime ? 8 : 10;
  // return Math.floor(
  //   (percentage / 100) * (numberOfTechnicians * technicianWorkingHours)
  // );
  return (percentage / 100) * (numberOfTechnicians * technicianWorkingHours);
};

export const convertFloatToHoursMinutes = (value) => {
  const isNegative = value < 0; // Check if the value is negative
  value = Math.abs(value); // Work with the absolute value

  var hours = Math.floor(value);
  var minutes = Math.floor((value - hours) * 60);

  let result = "";

  if (hours < 1) {
    if (minutes === 1) {
      result = "1 mint";
    } else if (minutes > 1) {
      result = minutes + " mints";
    } else {
      result = "0 hrs";
    }
  } else if (hours === 1) {
    if (minutes === 1) {
      result = "1 hr 1 mint";
    } else if (minutes > 1) {
      result = "1 hr " + minutes + " mints";
    } else {
      result = "1 hr";
    }
  } else {
    if (minutes === 1) {
      result = hours + " hrs 1 mint";
    } else if (minutes > 1) {
      result = hours + " hrs " + minutes + " mints";
    } else {
      result = hours + " hrs";
    }
  }

  // If the original value was negative, prepend a minus sign
  return isNegative ? `-${result}` : result;
};

export const getTransactionsByDate = (transactions, date) => {
  return transactions.filter(
    (item) => item.bookingDate === date && !item.carryForwardBookingId
  );
};

export const getCarryForwardTransactionsByDate = (transactions, date) => {
  return transactions.filter(
    (item) => item.bookingDate === date && item.carryForwardBookingId
  );
};

export const getTransactionsByDateAndSlot = (transactions, date, slotCode) => {
  return transactions.filter(
    (item) =>
      item.bookingDate === date &&
      item.slotCode === slotCode &&
      !item.carryForwardBookingId
  );
};

export const getCarryForwardTransactionsByDateAndSlot = (
  transactions,
  date,
  slotCode
) => {
  return transactions.filter(
    (item) =>
      item.bookingDate === date &&
      item.slotCode === slotCode &&
      item.carryForwardBookingId
  );
};

export const getAvailableTechniciansByDate = (
  technicians,
  date,
  staffHolidays,
  serviceCenterEmployeesLeaves
) => {
  const formattedDateKey = dayjs(date);
  let availableTechs = technicians.filter((technician) => {
    return (
      !staffHolidays.find(
        (holiday) =>
          holiday.userId === technician.userId && holiday.date === date
      ) &&
      !serviceCenterEmployeesLeaves.find((leave) => {
        const formattedFromDate = dayjs(leave.fromDate);
        const formattedToDate = dayjs(leave.toDate);
        return (
          technician.employeeId === leave.employeeId &&
          formattedDateKey.isSameOrAfter(formattedFromDate, "day") &&
          formattedDateKey.isSameOrBefore(formattedToDate, "day")
        );
      })
    );
  });

  return availableTechs.filter((technician) => {
    const availableFromDate = dayjs(technician.fromDate);
    const availableToDate = dayjs(technician.toDate);
    return technician.toDate
      ? formattedDateKey.isSameOrAfter(availableFromDate, "day") &&
          formattedDateKey.isSameOrBefore(availableToDate, "day")
      : formattedDateKey.isSameOrAfter(availableFromDate, "day");
  });
};

export const getTransactionsBookedHoursByDate = (dateTransactions) => {
  let dateBookedHours = 0;
  for (var transaction of dateTransactions) {
    let transactionDoneTime = 0;
    const transactionOperations = transaction.vehicleOperations;
    transactionDoneTime = transactionOperations.reduce(
      (accumulator, operationItem) => {
        return (accumulator += operationItem.isExtraService
          ? operationItem.extraServiceHours
          : operationItem.timeHours);
      },
      0
    );
    dateBookedHours += transactionDoneTime;
  }
  return dateBookedHours;
};

// Function to convert hex to rgba with a 70% opacity
export const hexToRgba = (hex, alpha = 1) => {
  let r = 0,
    g = 0,
    b = 0;

  // Expand shorthand form (e.g. "03F") to full form (e.g. "0033FF")
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex[1] + hex[2], 16);
    g = parseInt(hex[3] + hex[4], 16);
    b = parseInt(hex[5] + hex[6], 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

export const getTransactionsByServiceAdvisor = (
  transactions,
  serviceAdvisorUserId
) => {
  if (!Array.isArray(transactions)) return [];

  return transactions.filter(
    (item) =>
      item.serviceAdvisorId &&
      String(item.serviceAdvisorId) === String(serviceAdvisorUserId)
  );
};

/**
 * Copies text to clipboard
 * @param {string} text - The text to copy
 * @param {function} onSuccess - Callback on successful copy (optional)
 * @param {function} onError - Callback on error (optional)
 * @returns {Promise<boolean>} - Returns true if copy was successful
 */
export const handleCopyLink = async (text, onSuccess, onError) => {
  try {
    await navigator.clipboard.writeText(text);
    if (onSuccess) onSuccess();
    return true;
  } catch (error) {
    console.error("Copy to clipboard error:", error);
    if (onError) onError(error);
    return false;
  }
};

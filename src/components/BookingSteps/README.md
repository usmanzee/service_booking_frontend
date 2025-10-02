# Booking Components Usage

## Components Created:

1. **BookingSteps** - Reusable steps component
2. **TimeSlotSelector** - Time slot selection with morning/afternoon slots
3. **ServiceCenterDateSelector** - Service center and date selection
4. **BookingForm** - Customer and vehicle details form
5. **BookingNavigation** - Navigation buttons for steps

## Usage Example in AddBooking/UpdateBooking:

```jsx
import {
  BookingSteps,
  TimeSlotSelector,
  ServiceCenterDateSelector,
  BookingForm,
  BookingNavigation
} from "../../components";

// Replace existing step rendering with:
<BookingSteps currentStep={currentStep} />

// Replace slot selection with:
<TimeSlotSelector
  morningSlots={morningSlots}
  afternoonSlots={afternoonSlots}
  availableSlots={availableSlots}
  selectedTimeSlot={selectedTimeSlot}
  selectedDate={selectedDate}
  onSlotClick={handleSlotClick}
  loading={availableSlotsLoading}
  token={token}
/>

// Replace service center/date selection with:
<ServiceCenterDateSelector
  selectedBrand={selectedBrand}
  selectedServiceCenter={selectedServiceCenter}
  selectedDate={selectedDate}
  onServiceCenterChange={handleServiceCenterChange}
  onDateChange={handleDateChange}
  carryForwardId={carryForwardId}
  location={location}
  navigate={navigate}
/>

// Replace form with:
<BookingForm
  form={bookingForm}
  serviceAdvisors={serviceAdvisors}
  availableServiceAdvisors={availableServiceAdvisors}
  vehicleModels={vehicleModels}
  vehicleOperations={vehicleOperations}
  selectedVehicleOperations={selectedVehicleOperations}
  showExtraHoursField={showExtraHoursField}
  bookingStatuses={bookingStatuses}
  onServiceAdvisorChange={handleServiceAdvisorChange}
  onMobileNumberSearch={searchByMobileNumber}
  onVinNumberSearch={searchByVinNumber}
  onRegNumberSearch={searchCustomersByRegNumber}
  onVehicleModelChange={handleVehicleModelChange}
  onOperationSelect={handleOperationValuesSelect}
  onOperationDeselect={handleOperationValuesDeSelect}
  onWhatsappChange={handleWhatsappChange}
  carryForwardId={carryForwardId}
  sendSmsToCustomer={sendSmsToCustomer}
  onSendSmsChange={setSendSmsToCustomer}
/>

// Replace navigation with:
<BookingNavigation
  currentStep={currentStep}
  onPrevious={handleStepPrev}
  onNext={handleStepNext}
  onSubmit={submitCustomerForm}
  loading={createBookingLoading || updateBookingLoading}
  isUpdate={isUpdateMode}
/>
```

## Benefits:
- Eliminates code duplication between AddBooking and UpdateBooking
- Easier maintenance and updates
- Consistent UI across booking screens
- Reusable components for future booking-related features
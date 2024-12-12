const appConfig = {
  MG: {
    primaryColor: process.env.REACT_APP_MG_COLOR_PRIMARY,
    logoName: process.env.REACT_APP_MG_APP_LOGO_NAME,
    authReroute: process.env.REACT_APP_MG_AUTH_REROUTE_URL,
    metaTitle: "MG Booking - Ali & Sons",
    userBookingText:
      "If your MG is due to service, feel free to book in with the team today. With our state-of-the-art workshop, talented and experienced team of technicians, and host of manufacturer-approved parts and accessories, we are able to help keep your vehicle running at its best for longer. Simply complete the form below with a few key details and a member of our team will be in touch to make an appointment at a time that suits you. They will also be able to detail the full range of services and pricing. We look forward to hearing from you soon.",
    userBookingTC:
      "Inter Emirates Motors - MG UAE highly recommend early booking for your upcoming vehicle service appointment to ensure prompt and efficient assistance.",
    userBookingNumber: "800 64 823",
    showSendSMS: true,
  },
  SKODA: {
    primaryColor: process.env.REACT_APP_SKODA_COLOR_PRIMARY,
    logoName: process.env.REACT_APP_SKODA_APP_LOGO_NAME,
    authReroute: process.env.REACT_APP_SKODA_AUTH_REROUTE_URL,
    metaTitle: "Skoda Booking - Ali & Sons",
    userBookingText:
      "If your SKODA is due to service, feel free to book in with the team today. With our state-of-the-art workshop, talented and experienced team of technicians, and host of manufacturer-approved parts and accessories, we are able to help keep your vehicle running at its best for longer. Simply complete the form below with a few key details and a member of our team will be in touch to make an appointment at a time that suits you. They will also be able to detail the full range of services and pricing. We look forward to hearing from you soon.",
    userBookingTC:
      "SKODA UAE highly recommend early booking for your upcoming vehicle service appointment to ensure prompt and efficient assistance.",
    userBookingNumber: "800 64 823",
    showSendSMS: false,
  },
};

export default appConfig;

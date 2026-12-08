import MoreInfo from "./more-info";

const deviceInformation = [
  "Web browser type",
  "IP address",
  "Time zone",
  "Cookies installed on your device",
  "Individual web pages viewed",
  "Search terms or websites that referred you to our Site",
  "Interaction data related to your browsing behavior",
];

const personalInformation = [
  "Full Name",
  "Address",
  "Email Address",
  "Payment Information",
  "Telephone Number",
];

const processingPurposes = [
  "Fulfilling orders and contracts",
  "Managing your account",
  "Providing customer support",
  "Enhancing website functionality and analytics",
  "Preventing fraudulent or malicious activities",
];

const dataRights = [
  "The right to be informed about data collection and use",
  "The right to access your personal data",
  "The right to rectification of inaccurate or incomplete data",
  "The right to erasure (right to be forgotten)",
  "The right to restrict processing",
  "The right to data portability",
  "The right to object to data processing",
  "Rights regarding automated decision-making and profiling",
];

const legalDisclosures = [
  "Comply with a legal obligation or court order",
  "Protect the safety of individuals",
  "Prevent fraud or cyberattacks",
  "Address any government requests",
];

export default function PrivacyPolicy() {
  return (
    <MoreInfo title="Privacy Policy">
      <p>
        LúUNA (&quot;We&quot;, &quot;Us&quot;, or &quot;Our&quot;) is committed
        to protecting your personal data and ensuring its confidentiality. This
        Privacy Policy outlines how we collect, process, and safeguard the
        personal information of visitors and users of the LúUNA website (the
        &quot;Site&quot;). By using the Site, you consent to the terms outlined
        in this Privacy Policy.
      </p>

      <h2>Data Controller</h2>
      <p>
        LúUNA is the data controller responsible for the processing of your
        personal data in compliance with applicable data protection laws,
        including the GDPR (for EU residents) and the Indian Personal Data
        Protection Bill, 2019.
      </p>

      <h2>Personal Data We Collect</h2>
      <h3>Device Information</h3>
      <p>
        When you visit our Site, we automatically collect information about your
        device, including:
      </p>
      <ul>
        {deviceInformation.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>We refer to this data as &quot;Device Information.&quot;</p>
      <h3>Personal Information You Provide</h3>
      <p>
        When you register, make a purchase, or fill out any forms on our Site,
        we may collect personal information, including but not limited to:
      </p>
      <ul>
        {personalInformation.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        This information is required to fulfill contracts, deliver services, and
        manage customer relationships.
      </p>

      <h2>Why We Process Your Data</h2>
      <p>
        Our primary objective is to ensure the security of your data and enhance
        your experience on our Site. We only collect and process the necessary
        data for:
      </p>
      <ul>
        {processingPurposes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        <strong>Note:</strong> Device Information is used for statistical
        purposes and abuse prevention. It is not aggregated to identify any
        individual user unless required by law.
      </p>

      <h2>Your Consent and Rights</h2>
      <p>
        You have the option to visit our Site without disclosing personal
        information that can identify you. However, in order to use certain
        features, such as registering or subscribing to our newsletter, you may
        need to provide personal data.
      </p>
      <p>
        If you are uncertain about any mandatory information, feel free to
        contact us at{" "}
        <a href="mailto:contact.store@luuna.in">contact.store@luuna.in</a>.
      </p>

      <h2>Your Rights Under Data Protection Laws</h2>
      <p>
        If you are a resident of the European Union or other jurisdictions with
        data protection regulations, you have the following rights:
      </p>
      <ul>
        {dataRights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        To exercise these rights, contact us at{" "}
        <a href="mailto:contact.store@luuna.in">contact.store@luuna.in</a>.
      </p>
      <p>
        For residents of India, data processing complies with the Personal Data
        Protection Bill, 2019, which offers similar protections to GDPR.
      </p>

      <h2>Data Transfers</h2>
      <p>
        We may transfer your personal data outside of your jurisdiction,
        including to Canada and the United States. If you are an EU resident, we
        ensure that any data transfers are in accordance with GDPR standards,
        using appropriate safeguards such as standard contractual clauses.
      </p>

      <h2>Cookies and Tracking</h2>
      <p>
        Our website uses cookies and similar tracking technologies to improve
        your browsing experience and monitor website performance. By using our
        Site, you consent to the use of cookies. You can manage cookie settings
        in your browser or opt-out by contacting us.
      </p>

      <h2>Third-Party Links</h2>
      <p>
        Our Site may contain links to external websites that are not operated by
        us. We are not responsible for the privacy practices or content of such
        third-party websites. We recommend reviewing their privacy policies
        before sharing any personal information.
      </p>

      <h2>Data Security</h2>
      <p>
        We implement administrative, technical, and physical safeguards to
        protect your personal data from unauthorized access, use, or disclosure.
        While we strive to ensure the security of your information, no data
        transmission over the internet can be guaranteed to be 100% secure.
      </p>

      <h2>Legal Disclosures</h2>
      <p>
        We may disclose your personal data if required by law or in good faith
        to:
      </p>
      <ul>
        {legalDisclosures.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>Data Retention</h2>
      <p>
        We retain your personal data only as long as necessary to fulfill the
        purposes outlined in this Privacy Policy or as required by law. Upon
        request, we can delete your personal data unless otherwise required for
        legal obligations or security purposes.
      </p>

      <h2>Contact Us</h2>
      <p>
        If you have any questions about this Privacy Policy or your personal
        data rights, please contact us at{" "}
        <a href="mailto:contact.store@luuna.in">contact.store@luuna.in</a>.
      </p>
    </MoreInfo>
  );
}

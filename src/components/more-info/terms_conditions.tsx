import MoreInfo from "./more-info";

const intellectualPropertyRestrictions = [
  "Republish material from LúUNA.",
  "Sell, rent, or sub-license material from LúUNA.",
  "Reproduce, duplicate, or copy material from LúUNA.",
  "Redistribute content from LúUNA.",
];

const linkingOrganizations = [
  "Government agencies;",
  "Search engines;",
  "News organizations;",
  "Online directories, in the same manner as linking to other listed businesses;",
  "System-wide accredited businesses, except for soliciting non-profit organizations, charity shopping malls, and charity fundraising groups.",
];

const linkingCriteria = [
  "Does not make us look unfavourably;",
  "Does not imply sponsorship, endorsement, or approval;",
  "Fits within the context of the linking party's site.",
];

const linkingMethods = [
  "Our corporate name;",
  "The uniform resource locator (URL) being linked to;",
  "Any other appropriate description of our website.",
];

const commentRequirements = [
  "You have the legal right to post such content.",
  "The comments do not violate any Third-party intellectual property rights.",
  "The comments are not defamatory, offensive, unlawful, or invasive of privacy.",
  "The comments will not be used for unlawful business solicitation or promotional activities.",
];

const disclaimerLimitations = [
  "LúUNA will not be liable for any indirect, incidental, or consequential damages resulting from the use or inability to use the website.",
  "LúUNA will not be responsible for any errors, omissions, or inaccuracies in the content provided on the website.",
];

const disclaimerExceptions = [
  "Limit or exclude our or your liability for death or personal injury.",
  "Limit or exclude our or your liability for fraud or fraudulent misrepresentation.",
  "Limit any of our or your liabilities in any way not permitted under applicable law.",
];

export default function Terms_Conditions() {
  return (
    <MoreInfo title="Terms and Conditions">
      <p>
        Welcome to LúUNA! These terms and conditions outline the rules and
        regulations for the use of our website, located at{" "}
        <a href="https://luuna.in">https://luuna.in</a>.
      </p>
      <p>
        By accessing this website, you agree to comply with these terms and
        conditions. If you do not agree with any part of these terms, please
        refrain from using the LúUNA website.
      </p>

      <h2>Cookies</h2>
      <p>
        We use cookies to enhance your browsing experience. By accessing LúUNA,
        you consent to the use of cookies required for the website to function
        properly.
      </p>
      <p>
        A cookie is a text file placed on your hard drive by a web page server.
        It cannot deliver viruses or run programs on your computer. Cookies
        uniquely identify you and can only be read by the server that issued the
        cookie.
      </p>
      <p>
        We use cookies to gather information for statistical and marketing
        purposes. You have the option to accept or decline optional cookies, but
        essential cookies necessary for website functionality cannot be
        declined. By accepting these required cookies, you may also accept
        third-party cookies used in certain services (e.g., video display
        windows).
      </p>

      <h2>Intellectual Property Rights</h2>
      <p>
        Unless otherwise stated, LúUNA and/or its licensors own the intellectual
        property rights for all content on LúUNA. All rights are reserved. You
        may access this content for personal use, subject to the restrictions
        below.
      </p>
      <p>You must not:</p>
      <ul>
        {intellectualPropertyRestrictions.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>User-Generated Content (Comments)</h2>
      <p>
        Certain sections of our website allow users to post and exchange
        information and opinions. LúUNA does not pre-screen, edit, or review
        comments before they are posted. Comments reflect the views of the
        person who posts them and not the views of LúUNA, its agents, or
        affiliates. To the fullest extent permitted by applicable law, LúUNA
        shall not be held responsible for any liability, damages, or expenses
        caused by user-generated comments.
      </p>
      <p>
        LúUNA reserves the right to monitor and remove any comments deemed
        inappropriate, offensive, or in violation of these terms.
      </p>
      <p>By posting comments, you agree that:</p>
      <ul>
        {commentRequirements.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        By posting comments on LúUNA, you grant us a non-exclusive license to
        use, reproduce, and edit any comments in any form or media.
      </p>

      <h2>Hyperlinking to Our Content</h2>
      <p>
        The following organizations may link to our website without prior
        written approval:
      </p>
      <ul>
        {linkingOrganizations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        Other organizations may request to link to our website. We will evaluate
        and approve requests if we believe the link:
      </p>
      <ul>
        {linkingCriteria.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        If you want to link to our website, please email us at{" "}
        <a href="mailto:contact.store@luuna.in">contact.store@luuna.in</a> with
        your organization's details, contact information, and the URLs from
        which you intend to link.
      </p>
      <p>Approved organizations may link using:</p>
      <ul>
        {linkingMethods.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>
        You may not use LúUNA's logo or other artwork without a trademark
        license agreement.
      </p>

      <h2>Content Liability</h2>
      <p>
        LúUNA will not be held liable for any content appearing on your website.
        You agree to protect and defend us against any claims arising from your
        website. No link(s) should appear on your website that could be
        interpreted as defamatory, obscene, criminal, or that infringe on any
        third-party rights.
      </p>

      <h2>Reservation of Rights</h2>
      <p>
        We reserve the right to request the removal of any or all links to our
        website at any time. You agree to immediately remove links upon our
        request. We also reserve the right to modify these terms and our linking
        policy at any time.
      </p>

      <h2>Disclaimer</h2>
      <p>
        To the maximum extent permitted by law, LúUNA excludes all
        representations, warranties, and conditions related to this website and
        its use. The following limitations of liability apply:
      </p>
      <ul>
        {disclaimerLimitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>Nothing in this disclaimer will:</p>
      <ul>
        {disclaimerExceptions.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>Changes to These Terms</h2>
      <p>
        We may revise these terms and conditions at any time. By continuing to
        use LúUNA, you agree to any updated or amended terms.
      </p>

      <h2>Contact Information</h2>
      <p>
        If you have any questions about our Terms and Conditions, please contact
        us at:{" "}
        <a href="mailto:contact.store@luuna.in">contact.store@luuna.in</a>
      </p>
    </MoreInfo>
  );
}

import Image from "next/image";

import facebookIcon from "../../../assets/Images/Facebook.svg";
import instagramIcon from "../../../assets/Images/instagram.svg";
import twitterIcon from "../../../assets/Images/tiwitter.svg";
import whatsappIcon from "../../../assets/Images/Whatapp.svg";

import styles from "./CommunityBar.module.css";

export default function CommunityBar() {
  return (
    <section className={styles.communityBar}>
      <div className={styles.communityContent}>
        {/* Follow the journey */}
        <div className={styles.followSection}>
          <p>Follow the Journey</p>

          <div className={styles.socialIcons}>
            <a href="#" aria-label="Facebook">
              <Image src={facebookIcon} alt="" width={18} height={18} />
            </a>

            <a href="#" aria-label="Instagram">
              <Image src={instagramIcon} alt="" width={18} height={18} />
            </a>

            <a href="#" aria-label="X">
              <Image src={twitterIcon} alt="" width={18} height={18} />
            </a>
          </div>
        </div>

        {/* Join community */}
        <div className={styles.joinSection}>
          <button
            className={styles.communityButton}
            aria-label="Join community"
          >
            <Image src={whatsappIcon} alt="" width={18} height={18} />
            <span>Join the Community</span>
          </button>
        </div>
      </div>
    </section>
  );
}

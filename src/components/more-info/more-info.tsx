import type { ReactNode } from "react";

import Footer from "@/components/landing/Footer/Footer";
import Navbar from "@/components/landing/Navbar/Navbar";

import styles from "./more-info.module.css";

type MoreInfoProps = {
  title: string;
  children: ReactNode;
};

export default function MoreInfo({ title, children }: MoreInfoProps) {
  return (
    <>
      <Navbar />
      <main className={styles.page}>
        <article className={styles.policy}>
          <header className={styles.header}>
            <p className={styles.eyebrow}>MORE INFO</p>
            <h1>{title}</h1>
          </header>
          <div className={styles.content}>{children}</div>
        </article>
      </main>
      <Footer />
    </>
  );
}

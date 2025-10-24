import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.intro}>
          <h1>Wisenode PFP Generator</h1>
          <p>Create a retro-styled profile picture in your browser. Start by signing up so we can seed your unique image.</p>
        </div>
        <div className={styles.ctas}>
          <Link className={styles.button} href="/signup">Go to Signup</Link>
          <Link className={styles.button} href="/pfp">View PFP</Link>
        </div>
      </main>
    </div>
  );
}


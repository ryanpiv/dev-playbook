import styles from "./PageHeader.module.scss";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  lede?: string;
};

/** The top of a page: an optional eyebrow, the page's one `h1`, and an optional lede. */
export function PageHeader({ eyebrow, title, lede }: PageHeaderProps) {
  return (
    <header className={styles.pageHeader}>
      {eyebrow && <p className={styles.pageHeader__eyebrow}>{eyebrow}</p>}
      <h1 className={styles.pageHeader__title}>{title}</h1>
      {lede && <p className={styles.pageHeader__lede}>{lede}</p>}
    </header>
  );
}

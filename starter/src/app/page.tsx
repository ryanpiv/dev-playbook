import { PageHeader } from "@components/PageHeader";
import { SITE, STARTER_FEATURES } from "@data/site";

import styles from "./home.module.scss";

export default function HomePage() {
  return (
    <main className={styles.home}>
      <PageHeader eyebrow="Starter" title={SITE.name} lede={SITE.description} />
      <ul className={styles.home__list}>
        {STARTER_FEATURES.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
    </main>
  );
}

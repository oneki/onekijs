import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import CodeBlock from '@theme/CodeBlock';
import styles from './index.module.css';

const features: { title: string; description: string; to: string }[] = [
  {
    title: 'State without boilerplate',
    description:
      'Local and global state, services with reducers and sagas, dependency injection. Redux, Redux Saga and Immer work for you, hidden.',
    to: '/docs/guides/state-management/choose',
  },
  {
    title: 'Data in one hook',
    description:
      'useGet, usePost, ... and collections that filter, sort, search and page local arrays or remote APIs.',
    to: '/docs/guides/data-fetching/overview',
  },
  {
    title: 'Security included',
    description:
      'Login form, external login, OAuth2 and OpenID Connect with PKCE. Secure a page or an API call in one line.',
    to: '/docs/guides/security/concepts',
  },
  {
    title: 'Forms that scale',
    description: 'Fields, synchronous and asynchronous validations, rules between fields and a form controller.',
    to: '/docs/guides/forms/overview',
  },
  {
    title: 'Components for business apps',
    description:
      'Virtualized tables, trees, selects with remote data, date pickers, wizards, dashboards. Themable from top to bottom.',
    to: '/ui/components',
  },
  {
    title: 'Vite or Next.js',
    description: 'A client-side application with Vite and React Router, or server rendering with the Next.js App Router.',
    to: '/docs/guides/nextjs/setup',
  },
];

const example = `import { useGet } from 'onekijs';
import { Table } from 'onekijs-ui';

export default function UsersPage() {
  const [user] = useGet('/api/me');
  return (
    <>
      <h1>Hello {user?.firstname}</h1>
      <Table
        dataSource="/api/users"
        columns={[
          { id: 'firstname', title: 'Firstname' },
          { id: 'lastname', title: 'Lastname' },
          { id: 'email', title: 'Email' },
        ]}
      />
    </>
  );
}`;

function HomepageHeader() {
  const { siteConfig } = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      <div className={styles.heroGrid} aria-hidden="true" />
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className="container">
        <span className={styles.heroBadge}>React 19 · Vite · Next.js</span>
        <Heading as="h1" className={styles.heroTitle}>
          {siteConfig.title}
        </Heading>
        <p className={styles.heroSubtitle}>{siteConfig.tagline}</p>
        <p className={styles.heroDescription}>
          State, services, data fetching, authentication, forms, i18n and a complete UI library: everything a business
          application needs, in one coherent API.
        </p>
        <div className={styles.buttons}>
          <Link className={styles.buttonPrimary} to="/docs/quickstart">
            Get started →
          </Link>
          <Link className={styles.buttonSecondary} to="/ui/components">
            Browse the components
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="React framework and UI library"
      description="Oneki.js is an opinionated React framework (state, services, data fetching, security, forms, i18n) with a UI library for business applications."
    >
      <HomepageHeader />
      <main>
        <section className={styles.features}>
          <div className="container">
            <div className={styles.featureGrid}>
              {features.map((feature) => (
                <Link key={feature.title} to={feature.to} className={styles.card}>
                  <Heading as="h3" className={styles.cardTitle}>
                    {feature.title}
                  </Heading>
                  <p className={styles.cardDescription}>{feature.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section className={styles.codeSection}>
          <div className="container">
            <div className={styles.codeGrid}>
              <div>
                <span className={styles.eyebrow}>Less code</span>
                <Heading as="h2" className={styles.sectionTitle}>
                  A page with remote data in a few lines
                </Heading>
                <p className={styles.sectionText}>
                  The table loads the rows as you scroll and sends the sort and the filters to your API. No store, no
                  reducer, no effect to write.
                </p>
                <Link className={styles.textLink} to="/ui/components/table">
                  See the table in action →
                </Link>
              </div>
              <CodeBlock language="tsx">{example}</CodeBlock>
            </div>
          </div>
        </section>
      </main>
    </Layout>
  );
}

import React from 'react';
import clsx from 'clsx';
import { useLocation } from '@docusaurus/router';
import { useDoc } from '@docusaurus/theme-common/internal';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import styles from './styles.module.css';

function BreadcrumbItem({ children, href, isLast }) {
  if (isLast) {
    return (
      <li className="breadcrumb__item" aria-current="page">
        <span className="breadcrumb__link--active">{children}</span>
      </li>
    );
  }

  return (
    <li className="breadcrumb__item" aria-current="false">
      <Link className="breadcrumb__link" href={href}>
        {children}
      </Link>
      <span className="breadcrumb__separator">{` › `}</span>
    </li>
  );
}

export default function Breadcrumb() {
  const location = useLocation();
  const { metadata: docMetadata, frontMatter } = useDoc();
  const {
    breadcrumbs: showBreadcrumbs = true,
    breadcrumb: showBreadcrumb = true
  } = frontMatter;

  // Don't show breadcrumbs if disabled in frontmatter
  if (!showBreadcrumbs || !showBreadcrumb) {
    return null;
  }

  // Create breadcrumbs based on the document's sidebar position
  if (!docMetadata) {
    return null;
  }

  // For now, just show a simple breadcrumb based on the sidebar structure
  const breadcrumbs = [];

  // Add home link
  breadcrumbs.push({
    label: translate({ message: 'Home' }),
    href: '/',
    isLast: false
  });

  // Add sidebar category breadcrumbs
  if (docMetadata.sidebar) {
    // Extract category from the sidebar ID or document path
    const pathParts = docMetadata.source.pathname.split('/');
    if (pathParts.length > 1) {
      const category = pathParts[1];
      if (category && category !== 'docs') {
        breadcrumbs.push({
          label: category.charAt(0).toUpperCase() + category.slice(1),
          href: `/docs/${category}`,
          isLast: false
        });
      }
    }
  }

  // Add the current document as the last breadcrumb
  breadcrumbs.push({
    label: docMetadata.title,
    href: docMetadata.permalink,
    isLast: true
  });

  // Remove duplicates and filter out undefined items
  const uniqueBreadcrumbs = breadcrumbs.filter((item, index, self) =>
    index === self.findIndex(t => t.label === item.label)
  );

  if (uniqueBreadcrumbs.length < 2) {
    return null;
  }

  return (
    <nav
      className="breadcrumb"
      aria-label={translate({ message: 'Breadcrumb' })}
      style={{ margin: '1rem 0' }}
    >
      <ol className="breadcrumb__list">
        {uniqueBreadcrumbs.map((item, idx) => (
          <BreadcrumbItem
            key={idx}
            href={item.href}
            isLast={item.isLast}
          >
            {item.label}
          </BreadcrumbItem>
        ))}
      </ol>
    </nav>
  );
}
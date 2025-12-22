import React from 'react';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';
import Heading from '@theme/Heading';
import styles from './styles.module.css';

const quickLinks = [
  {
    title: translate({ message: 'Getting Started' }),
    to: '/docs/intro',
  },
  {
    title: translate({ message: 'ROS 2 Concepts' }),
    to: '/docs/module1/ros2-concepts',
  },
  {
    title: translate({ message: 'Simulation Setup' }),
    to: '/docs/module2/intro',
  },
  {
    title: translate({ message: 'AI Integration' }),
    to: '/docs/module3/intro',
  },
  {
    title: translate({ message: 'Capstone Project' }),
    to: '/docs/module5/intro',
  },
];

export default function QuickLinks() {
  return (
    <section className="quick-links">
      <Heading as="h3">
        {translate({ message: 'Quick Links' })}
      </Heading>
      <ul style={{
        listStyle: 'none',
        padding: 0,
        margin: 0,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '0.5rem'
      }}>
        {quickLinks.map((link, idx) => (
          <li key={idx} style={{ margin: 0 }}>
            <Link to={link.to} style={{
              display: 'block',
              padding: '0.5rem',
              borderRadius: 'var(--ifm-global-radius)',
              transition: 'background-color 0.2s ease'
            }}>
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
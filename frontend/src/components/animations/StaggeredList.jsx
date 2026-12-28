// StaggeredList.jsx - Renders children with staggered slide-up entrances
// Each child is wrapped in SlideUp with an incremental `delay`. Ideal for
// table rows, card grids, and list items.
// `stagger` = delay (ms) between each child; `className` applied to wrapper.

import { Children } from 'react';
import { SlideUp } from './SlideUp';

export function StaggeredList({ children, className = '', stagger = 80, duration = 500 }) {
  const items = Children.toArray(children);

  return (
    <div className={className}>
      {items.map((child, index) => (
        <SlideUp key={child.key != null ? child.key : index} delay={index * stagger} duration={duration}>
          {child}
        </SlideUp>
      ))}
    </div>
  );
}

export default StaggeredList;

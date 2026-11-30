import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useRouteMeta } from './RouteMetaSync';

/**
 * Consistent page header for CRM and Employee Portal views.
 * Automatically falls back to the centralized route metadata when `title` or `description`
 * are omitted, ensuring uniform heading hierarchy and copy across all modules.
 */
export default function PageHeader({
  title,
  description,
  breadcrumbs,
  badge,
  actions,
  className = '',
}) {
  const routeMeta = useRouteMeta();
  const resolvedTitle = title || routeMeta?.title;
  const resolvedDescription = description ?? routeMeta?.description;
  const resolvedBreadcrumbs = breadcrumbs ?? routeMeta?.breadcrumbs;

  return (
    <div className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${className}`}>
      <div className="min-w-0">
        {Array.isArray(resolvedBreadcrumbs) && resolvedBreadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-1.5 flex flex-wrap items-center gap-1 text-xs font-medium text-slate-500">
            {resolvedBreadcrumbs.map((crumb, idx) => {
              const isLast = idx === resolvedBreadcrumbs.length - 1;
              return (
                <React.Fragment key={`${crumb.label}-${idx}`}>
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />}
                  {crumb.path && !isLast ? (
                    <Link
                      to={crumb.path}
                      className="hover:text-brand-navy transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={isLast ? 'text-slate-700 font-semibold' : ''}>
                      {crumb.label}
                    </span>
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            {resolvedTitle}
          </h1>
          {badge}
        </div>

        {resolvedDescription && (
          <p className="mt-1 text-sm text-slate-500 max-w-3xl">
            {resolvedDescription}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

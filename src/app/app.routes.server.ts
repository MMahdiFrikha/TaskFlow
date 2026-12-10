import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'projects/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'projects/:id/edit',
    renderMode: RenderMode.Client
  },
  {
    path: 'projects/:id/tasks/new',
    renderMode: RenderMode.Client
  },
  {
    path: 'projects/:id/tasks/:taskId/edit',
    renderMode: RenderMode.Client
  },
  {
    path: 'users/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'admin',
    renderMode: RenderMode.Client
  },
  {
    path: 'admin/**',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Server
  }
];

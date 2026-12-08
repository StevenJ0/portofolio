import { existsSync } from 'node:fs';
import { projects } from '../src/content/projects.ts';
import { experiences } from '../src/content/experiences.ts';
import { validateProjects, validateExperiences } from '../src/content/validation.ts';
validateProjects(projects, existsSync);
for (const warning of validateExperiences(experiences, projects)) console.warn(`Warning: ${warning}`);
console.log(`Content validated: ${projects.length} projects`);

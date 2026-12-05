import assert from 'node:assert/strict';
import {validateExperiences} from '../../src/content/validation';
assert.throws(()=>validateExperiences([{organization:'Synthetic',role:'Synthetic role',period:'2025',type:'training',status:'published',problem:'Synthetic problem',approach:'Synthetic approach',outcome:'Synthetic outcome',relatedProject:'missing-target'}],[]),/Invalid experience related project/);
console.log('PASS: missing related target rejected before publication');

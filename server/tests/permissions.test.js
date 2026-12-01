import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isProjectOwner, isProjectMember } from '../utils/projectPermissions.js';

describe('projectPermissions', () => {
  const project = {
    owner: 'user-owner',
    members: [
      { user: 'user-owner', role: 'owner' },
      { user: { _id: 'user-member' }, role: 'member' },
    ],
  };

  it('identifies the project owner accurately', () => {
    assert.equal(isProjectOwner(project, 'user-owner'), true);
    assert.equal(isProjectOwner(project, 'user-member'), false);
    assert.equal(isProjectOwner(project, 'user-outsider'), false);
  });

  it('identifies project members including owner and populated member objects', () => {
    assert.equal(isProjectMember(project, 'user-owner'), true);
    assert.equal(isProjectMember(project, 'user-member'), true);
    assert.equal(isProjectMember(project, 'user-outsider'), false);
  });

  it('returns false for null project or missing userId', () => {
    assert.equal(isProjectOwner(null, 'user-owner'), false);
    assert.equal(isProjectMember(project, null), false);
  });
});

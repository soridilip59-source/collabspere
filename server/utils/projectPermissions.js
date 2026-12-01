export const isProjectOwner = (project, userId) => {
  if (!project || !userId) return false;
  const ownerId = project.owner?._id || project.owner;
  return String(ownerId) === String(userId);
};

export const isProjectMember = (project, userId) => {
  if (!project || !userId) return false;
  if (isProjectOwner(project, userId)) return true;

  return (project.members || []).some((member) => {
    const memberId = member.user?._id || member.user;
    return String(memberId) === String(userId);
  });
};

import ActivityCard from './ActivityCard.jsx';

export default function ActivityFeed({ groups = [] }) {
  const activities = groups.flatMap((group) => {
    if (group.status === 'DRAW_COMPLETED') {
      return [
        {
          key: `assignment-${group.groupId}`,
          icon: '🎁',
          title: `Your assignment in ${group.name} is ready.`,
          cta: 'Reveal',
          to: `/groups/${group.groupId}/assignment`,
        },
      ];
    }

    const items = [
      {
        key: `wishlist-${group.groupId}`,
        icon: '📝',
        title: `Add or update your wishlist for ${group.name}.`,
        cta: 'Edit wishlist',
        to: `/groups/${group.groupId}/wishlist`,
      },
    ];

    if (group.isOrganizer && group.memberCount >= 3) {
      items.push({
        key: `draw-${group.groupId}`,
        icon: '🎄',
        title: `${group.name} has ${group.memberCount} people. You can start the draw.`,
        cta: 'Go to group',
        to: `/groups/${group.groupId}`,
      });
    }

    return items;
  });

  if (!activities.length) return null;

  return (
    <section className="todo" aria-label="What needs you">
      <h2>What needs you</h2>
      <div className="activity-list">
        {activities.map((activity) => (
          <ActivityCard key={activity.key} {...activity} />
        ))}
      </div>
    </section>
  );
}

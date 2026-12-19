import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import GroupShell from '../components/group/GroupShell.jsx';
import Loader from '../components/common/Loader.jsx';
import PreferencesForm from '../components/group/PreferencesForm.jsx';
import { getGroup } from '../services/groupService.js';
import { emptyPreferences, getMyPreferences, saveMyPreferences } from '../services/preferencesService.js';

export default function Preferences() {
  const { groupId } = useParams();
  const [groupName, setGroupName] = useState('');
  const [preferences, setPreferences] = useState(emptyPreferences());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [group, saved] = await Promise.all([
        getGroup(groupId).catch((err) => {
          console.warn('Group name unavailable:', err.message);
          return null;
        }),
        getMyPreferences(groupId),
      ]);
      if (group) setGroupName(group.name);
      setPreferences(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);

  async function handleSave(value) {
    setSaving(true);
    setError('');
    setNotice('');
    try {
      const saved = await saveMyPreferences(groupId, value);
      setPreferences({ ...value, ...saved });
      setNotice('Preferences saved. Only your Secret Santa can see them.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <GroupShell brand="Santa" backTo={`/groups/${groupId}`}>
      <h1 className="x-title">Add your preferences</h1>
      <p className="x-sub">
        {groupName ? `For ${groupName} — ` : ''}help your Santa pick the perfect gift.
      </p>

      {loading ? (
        <Loader dark full label="Loading preferences…" />
      ) : (
        <PreferencesForm
          preferences={preferences}
          onChange={setPreferences}
          onSave={handleSave}
          saving={saving}
          error={error}
          notice={notice}
        />
      )}
    </GroupShell>
  );
}

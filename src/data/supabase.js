export const SUPABASE_URL = 'https://ceqczlsppjakomnrbnke.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_3yiMrqsgJrRDm6RH1_j9tA_Lxy9yjNd';

const TABLE_ENDPOINT = `${SUPABASE_URL}/rest/v1/janona_state`;

const HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json'
};

export async function fetchCloudState() {
  try {
    const res = await fetch(`${TABLE_ENDPOINT}?id=eq.main&select=payload`, {
      method: 'GET',
      headers: HEADERS
    });
    if (!res.ok) return null;
    const rows = await res.json();
    if (Array.isArray(rows) && rows[0]?.payload) {
      return rows[0].payload;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveCloudState(state) {
  try {
    const res = await fetch(TABLE_ENDPOINT, {
      method: 'POST',
      headers: {
        ...HEADERS,
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({
        id: 'main',
        payload: state,
        updated_at: new Date().toISOString()
      })
    });
    return res.ok;
  } catch {
    return false;
  }
}

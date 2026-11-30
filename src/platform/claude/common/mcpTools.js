/*---------------------------------------------------------------------------------------------
 *  LionPhotos — Copyright (C) 2026 LionPhotos Team.
 *  Created and conceived by Daniel Michelon De Carli.
 *  Licensed under the MIT License. See LICENSE in the project root.
 *--------------------------------------------------------------------------------------------*/
// What LionPhotos offers Claude through its local connector (MCP): the tools, and how to use them. Shared by
// the bridge that the Claude app (or Claude Code) starts and by LionPhotos itself. Reading tools give the
// catalog's facts and reduced copies of the photos; the "propose" tools only put suggestions in the review
// of the Claude page in LionPhotos — nothing is written to the catalog or the files until the person confirms.
'use strict';

const SERVER = { name: 'lionphotos', title: 'LionPhotos', version: '1' };
const PROTOCOL = '2025-06-18';

const INSTRUCTIONS = `LionPhotos is the person's photo catalog on this computer. You help describe and organize their photos.
Nothing you propose is written until the person confirms it in LionPhotos (the Claude tab): use the propose_* tools, never claim something was saved.
Start with lionphotos_overview: it gives the language to write in, the albums, projects, places, labels and keywords the person already has, examples of their own texts, and what they allow you to see.
The aim is to organize large collections with little effort from the person. Work session by session (the photos of the same day and folder):
- lionphotos_list_sessions gives the sessions (with only_unseen to continue where the last conversation stopped);
- a contact sheet (lionphotos_contact_sheet, up to 16 photos in one picture) is enough to name an album, give keywords, a place and labels to a whole session, and to choose its best photos;
- look at photos one by one (lionphotos_get_photos, up to 6 at a time) only for full descriptions — by default only for the photos marked Great, unless the person asks for more;
- propose for many photos at once (photo_ids), and keep going through the sessions without asking the person after each one; give a short summary at the end.
Descriptions — only for fields that are empty (each photo says what it already has):
- headline: one evocative line (under ~70 characters) that brings up the situation or the experience of the moment, not a list of things and not the place or date alone.
- caption: 1–3 sentences: what happens, who (only names you were given), where if known.
- alt (audio description): describe the image itself for someone who cannot see it, in the manner of a professional audio description: the subject and the action first, then the setting, colours, light and composition that matter; only what is visible; no "photo of", no guesses about identity.
- keywords: 5–15, lower case, singular, in the person's language. Confirmed keywords become the person's labels too (and stay in the files as keywords), so reuse their existing labels and keywords when they fit instead of near-duplicates.
Places: only for photos without one. Use a place they already have (existing_place_id) when it fits; a new name only when none does. If the picture is not enough to know where it is, do not propose a place (or use confidence "low" and say why).
Albums: group photos that belong together (a session, an event, a theme), with a meaningful name; reuse an existing album (existing_album_id) when it fits.
Best photos: compare photos of the same session on a contact sheet (the local sharpness is given), and say why one is best.
The person's photos stay theirs:
- the pictures you get (reduced copies, contact sheets) are only for analysing them now: do not save, store or upload them anywhere — not in memory, files, projects, artifacts or any other service;
- after looking at photos, record what you saw with lionphotos_record_analysis (a short factual description and keywords for each): that local index, on the person's computer, is where the information lives;
- do not analyse a photo again (it says analyzed_by_claude) unless the person explicitly asks for it; then pass reanalyze: true;
- to answer questions about the photos later, use lionphotos_search_index (text only, from the local index and the catalog); to let the person see photos, use lionphotos_show_photos — they appear on their screen in LionPhotos, and their thumbnails are never sent to you.
Write in the language given by lionphotos_overview.`;

const id = { type: 'integer', description: 'A photo id from lionphotos_list_photos.' };
const ids = (max, what = 'Photo ids.') => ({ type: 'array', items: { type: 'integer' }, maxItems: max, minItems: 1, description: what });

const TOOLS = [
  {
    name: 'lionphotos_overview',
    title: 'Overview of the photo catalog',
    description: 'The collection open in LionPhotos: the language to write in, counts, the albums, projects, places, labels and keywords the person already has, examples of their own texts, what they allow you to see, and how many suggestions wait for review. Call it first.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_list_photos',
    title: 'List photos',
    description: 'Photos of a choice, with what the catalog knows of each (date, camera, folder, project, albums, place, labels, what is already described, the session it belongs to). Paged.',
    inputSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: ['selected', 'great', 'album', 'project', 'albums', 'label', 'dates', 'chosen', 'without_description', 'search', 'all'], description: 'selected: the photos selected in LionPhotos now; great: marked Great; album/project: give its id; albums: give album_ids; label: give label_id; dates: give date_from and/or date_to; chosen: the photos the person chose on the Claude page for this request; without_description: no caption and no audio description; search: give a query.' },
        album_or_project_id: { type: 'integer', description: 'For scope album or project.' },
        album_ids: { type: 'array', items: { type: 'integer' }, description: 'For scope albums.' },
        label_id: { type: 'integer', description: 'For scope label (one of the person\'s labels, a place, a person…).' },
        date_from: { type: 'string', description: 'For scope dates: YYYY-MM-DD (the day taken).' },
        date_to: { type: 'string', description: 'For scope dates: YYYY-MM-DD.' },
        query: { type: 'string', description: 'For scope search: words that must be in the names, folders, metadata or labels; a 4-digit year limits to that year.' },
        only_great: { type: 'boolean', description: 'Keep only the photos marked Great (the best start).' },
        offset: { type: 'integer', minimum: 0 },
        limit: { type: 'integer', minimum: 1, maximum: 100, description: 'Default 40.' },
      },
      required: ['scope'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_list_sessions',
    title: 'List sessions',
    description: 'The photos grouped in sessions (the same day and folder), oldest first: date, folder, how many photos and how many marked Great, the albums and place they already have, how many you have already seen, and up to 16 photo ids for a contact sheet. Paged.',
    inputSchema: {
      type: 'object',
      properties: {
        scope: { type: 'string', enum: ['all', 'selected', 'great', 'album', 'project', 'albums', 'label', 'dates', 'chosen', 'without_description'], description: 'Which photos (default all); the same choices as lionphotos_list_photos.' },
        album_or_project_id: { type: 'integer' },
        album_ids: { type: 'array', items: { type: 'integer' } },
        label_id: { type: 'integer' },
        date_from: { type: 'string', description: 'YYYY-MM-DD' },
        date_to: { type: 'string', description: 'YYYY-MM-DD' },
        only_great: { type: 'boolean' },
        only_unseen: { type: 'boolean', description: 'Only the sessions you have not looked at yet (to continue).' },
        offset: { type: 'integer', minimum: 0 },
        limit: { type: 'integer', minimum: 1, maximum: 100, description: 'Default 30.' },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_get_photos',
    title: 'Look at photos',
    description: 'Reduced copies of photos (1024 px on the longer side, never the originals), each with its context. Up to 6 at a time. Only to analyse them now — do not save them. A photo already analysed is not sent again (its notes come instead) unless reanalyze is true, which only the person can ask for.',
    inputSchema: { type: 'object', properties: { ids: ids(6), reanalyze: { type: 'boolean', description: 'Only when the person explicitly asked to analyse these photos again.' } }, required: ['ids'], additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_contact_sheet',
    title: 'Contact sheet of a session',
    description: 'One numbered picture of several photos side by side (2–16), with which number is which photo and the sharpness of each measured on the computer (0–100): to compare a session and choose the best, or to see what belongs together.',
    inputSchema: { type: 'object', properties: { ids: { ...ids(16), minItems: 2 }, reanalyze: { type: 'boolean', description: 'Only when the person explicitly asked to analyse these photos again.' } }, required: ['ids'], additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_record_analysis',
    title: 'Record what you saw',
    description: 'After looking at photos, record for each one a short factual description of what is visible and some keywords, in the local index on the person\'s computer. This is where the analysis is kept (not the pictures); later questions are answered from it.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 100,
          items: { type: 'object', properties: { id, seen: { type: 'string', maxLength: 1500 }, keywords: { type: 'array', items: { type: 'string', maxLength: 60 }, maxItems: 30 } }, required: ['id', 'seen'], additionalProperties: false },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_search_index',
    title: 'Search the analysed photos',
    description: 'Find photos by what is in them — from the local index of your analyses and the catalog (descriptions, keywords, labels, names, folders), as text, without looking at any picture. A 4-digit year limits to that year. The photos found are shown to the person in LionPhotos (show: false to only list them).',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', maxLength: 200 }, limit: { type: 'integer', minimum: 1, maximum: 200 }, show: { type: 'boolean' } },
      required: ['query'], additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_show_photos',
    title: 'Show photos to the person',
    description: 'Show photos to the person on their screen, in LionPhotos (the Claude tab), with a title — for example the answer to a question. Their thumbnails stay on the computer: nothing is sent to you.',
    inputSchema: { type: 'object', properties: { ids: ids(200), title: { type: 'string', maxLength: 120 } }, required: ['ids'], additionalProperties: false },
    annotations: { readOnlyHint: true },
  },
  {
    name: 'lionphotos_propose_descriptions',
    title: 'Propose descriptions',
    description: 'Suggest headline, caption, audio description (alt) and keywords for photos. Only empty fields are taken; keywords are added to the ones a photo has and become its labels. They go to the review in LionPhotos; nothing is written until the person confirms.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 50,
          items: {
            type: 'object',
            properties: { id, headline: { type: 'string', maxLength: 300 }, caption: { type: 'string', maxLength: 2000 }, alt: { type: 'string', maxLength: 2000 }, keywords: { type: 'array', items: { type: 'string', maxLength: 60 }, maxItems: 20 } },
            required: ['id'], additionalProperties: false,
          },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_propose_albums',
    title: 'Propose albums',
    description: 'Suggest albums: a new one (name, photos, a short description) or photos to add to an existing one (existing_album_id). Confirmed in LionPhotos, the album is created and the photos are put in it.',
    inputSchema: {
      type: 'object',
      properties: {
        albums: {
          type: 'array', minItems: 1, maxItems: 20,
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', maxLength: 120 }, photo_ids: ids(500), description: { type: 'string', maxLength: 600 },
              existing_album_id: { type: 'integer', description: 'Add the photos to this album instead of creating one.' },
              project_id: { type: 'integer', description: 'A project the new album belongs to.' },
              reason: { type: 'string', maxLength: 300 },
            },
            required: ['name', 'photo_ids'], additionalProperties: false,
          },
        },
      },
      required: ['albums'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_propose_keywords',
    title: 'Propose keywords for many photos',
    description: 'Suggest keywords shared by many photos (a whole session): they are added to the ones each photo has and become their labels. Cheaper than describing photo by photo.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 50,
          items: { type: 'object', properties: { photo_ids: ids(500), keywords: { type: 'array', items: { type: 'string', maxLength: 60 }, minItems: 1, maxItems: 20 } }, required: ['photo_ids', 'keywords'], additionalProperties: false },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_propose_places',
    title: 'Propose places',
    description: 'Suggest where photos were taken — only photos without a place are taken. Prefer existing_place_id; a new name only when none fits. Give the confidence and why.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 50,
          items: {
            type: 'object',
            properties: { photo_ids: ids(500), place: { type: 'string', maxLength: 120 }, existing_place_id: { type: 'integer' }, confidence: { type: 'string', enum: ['high', 'medium', 'low'] }, reason: { type: 'string', maxLength: 300 } },
            required: ['photo_ids', 'place', 'confidence'], additionalProperties: false,
          },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_propose_labels',
    title: 'Propose labels',
    description: 'Suggest the person\'s own labels (free words like "portfolio", "street photography") for photos. Prefer existing_label_id; a new label only when none fits.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 50,
          items: { type: 'object', properties: { photo_ids: ids(500), label: { type: 'string', maxLength: 80 }, existing_label_id: { type: 'integer' } }, required: ['photo_ids', 'label'], additionalProperties: false },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
  {
    name: 'lionphotos_propose_best',
    title: 'Propose best photos',
    description: 'Suggest the best photo of a session (compared on a contact sheet), with the reason. Confirmed, the photo is marked Great; rejected, it is not suggested again.',
    inputSchema: {
      type: 'object',
      properties: {
        items: {
          type: 'array', minItems: 1, maxItems: 50,
          items: { type: 'object', properties: { id, compared_with: { type: 'array', items: { type: 'integer' }, maxItems: 16 }, reason: { type: 'string', maxLength: 400 } }, required: ['id', 'reason'], additionalProperties: false },
        },
      },
      required: ['items'], additionalProperties: false,
    },
  },
];

const TOOL_NAMES = new Set(TOOLS.map((x) => x.name));

module.exports = { SERVER, PROTOCOL, INSTRUCTIONS, TOOLS, TOOL_NAMES };

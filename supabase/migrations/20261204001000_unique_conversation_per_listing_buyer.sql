-- There are no duplicate pairs in the new project. Enforce the invariant used by getOrCreateConversation.
create unique index conversations_listing_buyer_uniq
  on public.conversations (listing_id, buyer_id);

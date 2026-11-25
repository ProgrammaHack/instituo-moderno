# Architecture rules

- Use the shared editable conventions list for internship and institution agreements; store collaboration names and optional logos together in the existing editable page JSON, accepting legacy string entries, so current content and CMS caching remain compatible without a separate data source.
- Resolve interinstitutional agreement logos from editable page overrides keyed by the stable agreement code (including an explicit hidden value), then cached CMS partners with explicit institution aliases, so inline changes persist without altering shared partner logos.
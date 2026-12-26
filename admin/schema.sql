CREATE TABLE IF NOT EXISTS products (
 id TEXT PRIMARY KEY,
 data TEXT NOT NULL CHECK(json_valid(data)),
 revision INTEGER NOT NULL DEFAULT 1,
 modified TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS history (
 product_id TEXT NOT NULL, revision INTEGER NOT NULL,
 modified TEXT NOT NULL, status TEXT NOT NULL, title TEXT NOT NULL,
 PRIMARY KEY(product_id,revision)
);
CREATE TRIGGER IF NOT EXISTS catalog_created AFTER INSERT ON products BEGIN
 INSERT INTO history VALUES (NEW.id,NEW.revision,NEW.modified,json_extract(NEW.data,'$.status'),json_extract(NEW.data,'$.title'));
END;
CREATE TRIGGER IF NOT EXISTS catalog_changed AFTER UPDATE ON products BEGIN
 INSERT INTO history VALUES (NEW.id,NEW.revision,NEW.modified,json_extract(NEW.data,'$.status'),json_extract(NEW.data,'$.title'));
END;

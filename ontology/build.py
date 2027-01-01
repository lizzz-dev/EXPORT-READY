"""Generate the import-free schema and the bundled synthetic assertion fixture."""

import argparse
from collections import defaultdict
from hashlib import sha256
import json
from pathlib import Path
import re
from xml.etree import ElementTree as XML


ROOT = Path(__file__).resolve().parent
CATALOG = ROOT.parent / "docs/regulatory-ontology/catalog.json"
BASE = "urn:exportready:ontology:"
TERM = BASE + "term:"
SYN = BASE + "version:synthetic:"
RELEASE = "2b.2"
RDF = "http://www.w3.org/1999/02/22-rdf-syntax-ns#"
RDFS = "http://www.w3.org/2000/01/rdf-schema#"
OWL = "http://www.w3.org/2002/07/owl#"
XSD = "http://www.w3.org/2001/XMLSchema#"
SKOS = "http://www.w3.org/2004/02/skos/core#"
GRAPH = BASE + "graph:"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def keyed(rows):
    result = {row["id"]: row for row in rows}
    if len(result) != len(rows):
        raise ValueError("Duplicate catalog ID")
    return result


def ancestry(classes, kind):
    result = set()
    while kind:
        if kind in result or kind not in classes:
            raise ValueError(f"Invalid ancestry: {kind}")
        result.add(kind)
        kind = classes[kind]["parent"]
    return result


def iri(value):
    return ("iri", value, None)


def literal(value, datatype=XSD + "string"):
    return ("literal", value, datatype)


def rdf_term(obj):
    kind, value, datatype = obj
    if kind == "iri":
        return f"<{value}>"
    encoded = json.dumps(value, ensure_ascii=False)
    return encoded + (f"^^<{datatype}>" if datatype != XSD + "string" else "")


def turtle(triples):
    return "".join(sorted(f"<{s}> <{p}> {rdf_term(o)} .\n" for s, p, o in set(triples)))


def rdfxml(triples):
    for prefix, namespace in (("rdf", RDF), ("rdfs", RDFS), ("owl", OWL), ("skos", SKOS)):
        XML.register_namespace(prefix, namespace)
    def tag(namespace, name):
        return f"{{{namespace}}}{name}"

    root = XML.Element(tag(RDF, "RDF"))
    grouped = defaultdict(list)
    for subject, predicate, value in sorted(set(triples)):
        grouped[subject].append((predicate, value))
    for subject, statements in grouped.items():
        node = XML.SubElement(root, tag(RDF, "Description"), {tag(RDF, "about"): subject})
        for predicate, (kind, value, datatype) in statements:
            namespace, local = predicate.rsplit("#", 1)
            prop = XML.SubElement(node, tag(namespace + "#", local))
            if kind == "iri":
                prop.set(tag(RDF, "resource"), value)
            else:
                prop.text = value
                if datatype != XSD + "string":
                    prop.set(tag(RDF, "datatype"), datatype)
    XML.indent(root)
    return XML.tostring(root, encoding="unicode", xml_declaration=True) + "\n"


def schema(catalog):
    classes = keyed(catalog["classes"])
    objects = keyed(catalog["objectProperties"])
    datatypes = keyed(catalog["datatypeProperties"])
    ids = [*classes, *objects, *datatypes]
    if len(set(ids)) != len(ids) or any(not re.fullmatch(r"[A-Za-z][A-Za-z0-9]*", key) for key in ids):
        raise ValueError("Invalid or colliding catalog term IDs")
    root = BASE + "schema"
    triples = [
        (root, RDF + "type", iri(OWL + "Ontology")),
        (root, OWL + "versionIRI", iri(BASE + "release:" + RELEASE)),
        (root, RDFS + "label", literal("ExportReady regulatory ontology")),
        (root, OWL + "versionInfo", literal(RELEASE)),
        (SKOS + "definition", RDF + "type", iri(OWL + "AnnotationProperty")),
    ]
    for key, row in classes.items():
        if "Entity" not in ancestry(classes, key):
            raise ValueError(f"Disconnected class: {key}")
        triples.extend([
            (TERM + key, RDF + "type", iri(OWL + "Class")),
            (TERM + key, RDFS + "label", literal(row["englishLabel"])),
            (TERM + key, SKOS + "definition", literal(row["definition"])),
        ])
        if row["parent"]:
            triples.append((TERM + key, RDFS + "subClassOf", iri(TERM + row["parent"])))
    for left, right in catalog["disjointClasses"]:
        if left == right or left not in classes or right not in classes:
            raise ValueError(f"Invalid disjoint classes: {left}/{right}")
        triples.append((TERM + left, OWL + "disjointWith", iri(TERM + right)))
    for table, kind in ((objects, "ObjectProperty"), (datatypes, "DatatypeProperty")):
        for key, row in table.items():
            label = re.sub(r"(?<=[a-z0-9])(?=[A-Z])|(?<=[A-Z])(?=[A-Z][a-z])", " ", key)
            if row["domain"] not in classes or (
                kind == "ObjectProperty" and row["range"] not in classes
            ) or (kind == "DatatypeProperty" and row["range"] not in {"xsd:string", "xsd:anyURI", "xsd:dateTime"}):
                raise ValueError(f"Invalid domain or range: {key}")
            target = (TERM + row["range"] if kind == "ObjectProperty" else
                      XSD + row["range"].split(":")[1])
            triples.extend([
                (TERM + key, RDF + "type", iri(OWL + kind)),
                (TERM + key, RDFS + "domain", iri(TERM + row["domain"])),
                (TERM + key, RDFS + "range", iri(target)),
                (TERM + key, RDFS + "label", literal(label)),
                (TERM + key, SKOS + "definition", literal(row["constraint"])),
            ])
            inverse = row.get("inverse")
            if inverse:
                other = objects[inverse]
                if (other["domain"], other["range"], other["inverse"]) != (row["range"], row["domain"], key):
                    raise ValueError(f"Invalid inverse: {key}")
                if key < inverse:
                    triples.append((TERM + key, OWL + "inverseOf", iri(TERM + inverse)))
    return triples


def synth_id(key):
    if not re.fullmatch(r"[a-z][a-z0-9-]*", key):
        raise ValueError(f"Invalid synthetic key: {key}")
    return SYN + key + ":v1"


def digest(row):
    return sha256(json.dumps(row, sort_keys=True, ensure_ascii=False).encode()).hexdigest()


def admit_synthetic(catalog, rows, partition="synthetic"):
    """Admit only the local synthetic projection. Publication is disabled for this adapter."""
    if partition != "synthetic":
        raise ValueError("Only the synthetic projection accepts assertions")
    policy = catalog["partitions"][partition]
    classes = keyed(catalog["classes"])
    private_root = catalog["partitionExclusions"]["privateRootClass"]
    objects = keyed(catalog["objectProperties"])
    datatypes = keyed(catalog["datatypeProperties"])
    records = keyed(rows)
    triples = []
    for key, row in records.items():
        owner = synth_id(key)
        ancestors = ancestry(classes, row["class"])
        if private_root in ancestors or row.get("tenantBinding") is not None:
            raise ValueError(f"Tenant-bound node: {key}")
        if (row.get("origin") not in policy["allowedOriginPartitions"] or
            row.get("boundary") != policy["dataBoundary"]):
            raise ValueError(f"Foreign partition: {key}")
        triples.append((owner, RDF + "type", iri(TERM + row["class"])))
        values = {"stableId": "SYNTHETIC-" + key}
        if "VersionedEntity" in ancestors:
            values.update(versionId="v1", contentDigest=digest(row))
        for predicate, raw in values.items():
            triples.append((owner, TERM + predicate, literal(raw)))
        for predicate, raw in row.get("data", {}).items():
            prop = datatypes.get(predicate)
            if not prop or prop["domain"] not in ancestors or predicate in values:
                raise ValueError(f"Invalid datatype property: {key}/{predicate}")
            for value in raw if isinstance(raw, list) else [raw]:
                if value.startswith("@digest:"):
                    value = digest(records[value.removeprefix("@digest:")])
                triples.append((owner, TERM + predicate, literal(value, XSD + prop["range"][4:])))
        for predicate, targets in row.get("links", {}).items():
            prop = objects.get(predicate)
            if not prop or prop["domain"] not in ancestors:
                raise ValueError(f"Invalid object domain: {key}/{predicate}")
            for target in targets:
                if target not in records or prop["range"] not in ancestry(classes, records[target]["class"]):
                    raise ValueError(f"Unresolved or incompatible endpoint: {predicate}/{target}")
                triples.append((owner, TERM + predicate, iri(synth_id(target))))
    return triples


def synthetic_rows():
    return [
        {"origin": "synthetic", "boundary": "SYNTHETIC_TEST"} | row
        for row in read(ROOT / "fixtures/synthetic.json")
    ]


def outputs(catalog):
    triples = schema(catalog)
    return {
        "schema.ttl": turtle(triples),
        "schema.owl": rdfxml(triples),
        "shapes-domains.ttl": domain_shapes(catalog),
        "fixtures/synthetic.ttl": turtle(admit_synthetic(catalog, synthetic_rows())),
    }


def domain_shapes(catalog):
    """Validate actual asserted endpoints against the schema ancestry in the data graph."""
    lines = [
        f"@prefix er: <{TERM}> .",
        "@prefix sh: <http://www.w3.org/ns/shacl#> .",
        f"@prefix xsd: <{XSD}> .",
        "",
    ]
    cardinalities = {
        "edgeSubject", "edgeObject", "predicateKey", "listingCategoryCode",
        "observedOrganization", "statementText", "sourceUri", "classificationCode",
        "listingNotes", "isoEdition", "isoClause", "isoSourceSection",
    }
    for rows, constraint in ((catalog["objectProperties"], "class"), (catalog["datatypeProperties"], "datatype")):
        for row in rows:
            name = row["id"]
            target = "er:" + row["range"] if constraint == "class" else row["range"]
            lines.append(
                f"<{BASE}shape:domain:{name}> a sh:NodeShape ; sh:targetSubjectsOf er:{name} ; "
                f"sh:class er:{row['domain']} ; sh:property [ sh:path er:{name} ; sh:{constraint} {target} ] ."
            )
            if name in cardinalities:
                count = {"1": "sh:minCount 1 ; sh:maxCount 1", "0..1": "sh:maxCount 1"}[row["assertedCardinality"]]
                lines.append(
                    f"<{BASE}shape:count:{name}> a sh:NodeShape ; sh:targetClass er:{row['domain']} ; "
                    f"sh:property [ sh:path er:{name} ; {count} ] ."
                )
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Reject stale tracked outputs.")
    args = parser.parse_args()
    for name, content in outputs(read(CATALOG)).items():
        path = ROOT / name
        if args.check:
            if path.read_text(encoding="utf-8") != content:
                raise SystemExit(f"Generated output differs: {name}")
        else:
            path.write_text(content, encoding="utf-8", newline="\n")

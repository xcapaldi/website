// Plain-text rendering of a page for curl/wget/httpie (njs, nginx).
// Reads the page HTML and lays it out as a 72-column text file:
// paragraphs and list items are word-wrapped with hanging indents,
// <pre> is kept verbatim, links become numbered references and images
// become "[image: url]". See deploy/nginx.conf.
var fs = require('fs');
var SITE = 'https://xcapaldi.com';
var WIDTH = 72;

function decode(s) {
    return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
            .replace(/&amp;/g, '&');
}
function text(s) { return decode(s.replace(/<[^>]+>/g, '')); }
function abs(h) { return h.charAt(0) === '/' ? SITE + h : h; }
function pad(s, n) { while (s.length < n) { s += ' '; } return s; }
function spaces(n) { return pad('', n); }

// Greedy word wrap. first: prefix for line 1; indent: for the rest.
function wrap(s, first, indent, width) {
    var words = s.replace(/\s+/g, ' ').trim().split(' ');
    var lines = [], line = first;
    var start = first.length;
    for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (line.length > start && line.length + 1 + w.length > width) {
            lines.push(line.replace(/\s+$/, ''));
            line = indent + w; start = indent.length;
        } else {
            line += (line.length > start ? ' ' : '') + w;
        }
    }
    lines.push(line.replace(/\s+$/, ''));
    return lines.join('\n');
}

function attr(attrs, name) {
    var m = attrs.match(new RegExp(name + '="([^"]*)"'));
    return m ? m[1] : '';
}

function items(inner) {
    var out = [], re = /<li[^>]*>([\s\S]*?)<\/li>/gi, m;
    while ((m = re.exec(inner)) !== null) { out.push(m[1]); }
    return out;
}

function list(tag, attrs, inner) {
    var cls = attr(attrs, 'class'), out = [];
    var n = parseInt(attr(attrs, 'start') || '1', 10);
    items(inner).forEach(function (li) {
        if (/\bbuilt\b/.test(cls)) {
            var name = text((li.match(/class="name">([\s\S]*?)<\/span>/) || [])[1] || '');
            var desc = text((li.match(/class="desc">([\s\S]*?)<\/span>/) || [])[1] || '');
            var rest = text(li.replace(/<span class="(name|desc)">[\s\S]*?<\/span>/g, ''));
            var d = wrap(desc, '', '', 26).split('\n');
            var s = pad(name, 15) + pad(d[0], 27) + rest.trim();
            for (var i = 1; i < d.length; i++) { s += '\n' + spaces(15) + d[i]; }
            out.push(s);
            return;
        }
        var parts = li.split(/<br\s*\/?>/i).map(text);
        var first, indent;
        if (/\brefs\b/.test(cls)) { first = ''; indent = spaces(4); }
        else if (/\blog\b/.test(cls)) { first = ''; indent = spaces(12); }
        else if (tag === 'ol') { first = pad(n + '.', 4); indent = spaces(4); n++; }
        else { first = '- '; indent = '  '; }
        if (/\blog\b/.test(cls)) {
            var t = parts.join(' '), date = t.slice(0, 12);
            out.push(wrap(t.slice(12), date, indent, WIDTH));
            return;
        }
        out.push(parts.map(function (p, i) {
            return wrap(p, i === 0 ? first : indent, indent, WIDTH);
        }).join('\n'));
    });
    return out.join(/\bspaced\b/.test(cls) ? '\n\n' : '\n');
}

function toText(html) {
    var m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    var b = m ? m[1] : html;
    var refs = [];
    b = b.replace(/<!--[\s\S]*?-->/g, '');
    b = b.replace(/<img[^>]*?src="([^"]*)"[^>]*>/gi, function (_, src) {
        return '[image: ' + abs(src) + ']<br>';
    });
    b = b.replace(/<a\s[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
        function (_, h, t) {
            var d = text(t);
            if (h.charAt(0) === '#' || d === h || 'mailto:' + d === h ||
                'https://' + d === h || 'https://www.' + d === h) {
                return t;
            }
            var u = abs(h), n = refs.indexOf(u);
            if (n < 0) { refs.push(u); n = refs.length - 1; }
            return t + '[' + (n + 1) + ']';
        });
    var blocks = [], re = /<(h1|h2|pre|p|ul|ol|figure)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi;
    while ((m = re.exec(b)) !== null) {
        var tag = m[1].toLowerCase(), attrs = m[2] || '', inner = m[3], out;
        if (tag === 'h1' || tag === 'h2') { out = text(inner); }
        else if (tag === 'pre') { out = text(inner).replace(/^\n/, '').replace(/\n$/, ''); }
        else if (tag === 'ul' || tag === 'ol') { out = list(tag, attrs, inner); }
        else if (tag === 'figure') {
            out = inner.split(/<br\s*\/?>/i).map(function (p) {
                return wrap(text(p), '', '', WIDTH);
            }).join('\n');
        } else if (/\blines\b/.test(attr(attrs, 'class'))) {
            out = text(inner).split('\n').map(function (l) {
                return wrap(l, '', '', WIDTH);
            }).join('\n');
        } else { out = wrap(text(inner), '', '', WIDTH); }
        blocks.push({ heading: tag === 'h1' || tag === 'h2', text: out });
    }
    var s = '';
    blocks.forEach(function (bl, i) {
        if (i > 0) { s += blocks[i - 1].heading ? '\n' : '\n\n'; }
        s += bl.text;
    });
    s += '\n';
    if (refs.length) {
        s += '\nREFERENCES\n----------\n';
        for (var i = 0; i < refs.length; i++) {
            s += pad('[' + (i + 1) + ']', 5) + refs[i] + '\n';
        }
    }
    return s;
}

function render(r) {
    var uri = r.variables.plain_uri;
    var root = r.variables.document_root;
    var status = 200, html;
    try {
        html = fs.readFileSync(root + uri + 'index.html', 'utf8');
    } catch (e) {
        status = 404;
        try { html = fs.readFileSync(root + '/404.html', 'utf8'); }
        catch (e2) { html = '<p>404 Not Found</p>'; }
    }
    r.headersOut['Content-Type'] = 'text/plain; charset=utf-8';
    r.headersOut['Vary'] = 'User-Agent, Accept';
    r.return(status, toText(html));
}

export default { render, toText };

// Plain-text rendering of a page for curl/wget/httpie (njs, nginx).
// Takes the page HTML, keeps the body text, turns links into numbered
// references and images into "[image: url]". See deploy/nginx.conf.
var fs = require('fs');
var SITE = 'https://xcapaldi.com';

function decode(s) {
    return s.replace(/&lt;/g, '<').replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
            .replace(/&amp;/g, '&');
}

function abs(h) { return h.charAt(0) === '/' ? SITE + h : h; }

function toText(html) {
    var m = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
    var b = m ? m[1] : html;
    var refs = [];
    b = b.replace(/<!--[\s\S]*?-->\n?/g, '');
    b = b.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
    b = b.replace(/<img[^>]*?src="([^"]*)"[^>]*>/gi, function (_, src) {
        return '[image: ' + abs(src) + ']';
    });
    b = b.replace(/<a\s[^>]*?href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
        function (_, h, t) {
            var text = t.replace(/<[^>]+>/g, '');
            var d = decode(text);
            if (h.charAt(0) === '#' || d === h || 'mailto:' + d === h ||
                'https://' + d === h || 'https://www.' + d === h) {
                return text;
            }
            var u = abs(h), n = refs.indexOf(u);
            if (n < 0) { refs.push(u); n = refs.length - 1; }
            return text + '[' + (n + 1) + ']';
        });
    b = b.replace(/<pre[^>]*>\n?/gi, '').replace(/<\/figure>/gi, '\n');
    b = decode(b.replace(/<[^>]+>/g, ''));
    b = b.replace(/\n{3,}/g, '\n\n').replace(/^\s*\n/, '').replace(/\s*$/, '\n');
    if (refs.length) {
        b += '\nREFERENCES\n----------\n';
        for (var i = 0; i < refs.length; i++) {
            var tag = '[' + (i + 1) + ']';
            b += tag + '     '.slice(tag.length) + refs[i] + '\n';
        }
    }
    return b;
}

function render(r) {
    var uri = r.variables.plain_uri;
    var root = r.variables.document_root;
    var file = root + uri + (uri.slice(-1) === '/' ? 'index.html' : '');
    var status = 200, html;
    try {
        html = fs.readFileSync(file, 'utf8');
    } catch (e) {
        status = 404;
        try { html = fs.readFileSync(root + '/404.html', 'utf8'); }
        catch (e2) { html = '404 Not Found'; }
    }
    r.headersOut['Content-Type'] = 'text/plain; charset=utf-8';
    r.headersOut['Vary'] = 'User-Agent, Accept';
    r.return(status, toText(html));
}

export default { render, toText };

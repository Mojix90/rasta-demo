/*
 * تولیدکننده کد QR — پیاده‌سازی سبک برای قالب رستا
 * حالت بایت (UTF-8)، سطح تصحیح خطای M، نسخه‌های ۱ تا ۱۰
 * بدون هیچ وابستگی؛ آفلاین و داخل مرورگر کار می‌کند.
 * مجوز: MIT
 * Copyright (c) 2026 Rasta template
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software to use, copy, modify and distribute it,
 * provided this notice is kept in all copies. The software is provided
 * "as is", without warranty of any kind.
 */
'use strict';

var RastaQR = (function () {
    // جدول نسخه‌ها برای سطح M: [مجموع کدواژه، کدواژه تصحیح هر بلوک،
    //   تعداد بلوک گروه۱، داده هر بلوک گروه۱، تعداد بلوک گروه۲، داده هر بلوک گروه۲]
    var VERSIONS = [
        [26, 10, 1, 16, 0, 0],
        [44, 16, 1, 28, 0, 0],
        [70, 26, 1, 44, 0, 0],
        [100, 18, 2, 32, 0, 0],
        [134, 24, 2, 43, 0, 0],
        [172, 16, 4, 27, 0, 0],
        [196, 18, 4, 31, 0, 0],
        [242, 22, 2, 38, 2, 39],
        [292, 22, 3, 36, 2, 37],
        [346, 26, 4, 43, 1, 44]
    ];
    var ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
                 [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    var REMAINDER = [0, 7, 7, 7, 7, 7, 0, 0, 0, 0];

    // میدان گالوا GF(256) با چندجمله‌ای اولیه 0x11D
    var EXP = [], LOG = [];
    (function () {
        var x = 1;
        for (var i = 0; i < 255; i++) {
            EXP[i] = x; LOG[x] = i;
            x <<= 1;
            if (x & 0x100) x ^= 0x11D;
        }
        for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
    })();

    function gfMul(a, b) {
        return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    }

    // چندجمله‌ای مولد رید-سولومون برای n کدواژه تصحیح
    function rsDivisor(deg) {
        var poly = [1]; // ضرایب از درجه بالا به پایین؛ با ضرب در (x + α^i) ساخته می‌شود
        for (var i = 0; i < deg; i++) {
            poly.push(0);
            for (var j = poly.length - 1; j > 0; j--) {
                poly[j] = poly[j] ^ gfMul(poly[j - 1], EXP[i]);
            }
        }
        return poly;
    }

    function rsRemainder(data, divisor) {
        var result = [];
        for (var i = 0; i < divisor.length - 1; i++) result.push(0);
        for (var k = 0; k < data.length; k++) {
            var factor = data[k] ^ result.shift();
            result.push(0);
            for (var j = 0; j < result.length; j++) {
                result[j] ^= gfMul(divisor[j + 1], factor);
            }
        }
        return result;
    }

    function dataCapacity(version) {
        var v = VERSIONS[version - 1];
        return v[2] * v[3] + v[4] * v[5];
    }

    function byteCapacity(version) {
        var countBits = version <= 9 ? 8 : 16;
        return Math.floor((dataCapacity(version) * 8 - 4 - countBits) / 8);
    }

    // ساخت کدواژه‌های داده: حالت بایت + شمارنده + داده + پایان + پد
    function makeDataCodewords(bytes, version) {
        var capacity = dataCapacity(version);
        var bits = [];
        function pushBits(val, len) {
            for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
        }
        pushBits(0x4, 4); // حالت بایت
        pushBits(bytes.length, version <= 9 ? 8 : 16);
        bytes.forEach(function (b) { pushBits(b, 8); });
        // پایان و هم‌تراز کردن با مرز بایت
        var term = Math.min(4, capacity * 8 - bits.length);
        for (var i = 0; i < term; i++) bits.push(0);
        while (bits.length % 8 !== 0) bits.push(0);
        var codewords = [];
        for (var k = 0; k < bits.length; k += 8) {
            var byte = 0;
            for (var j = 0; j < 8; j++) byte = (byte << 1) | bits[k + j];
            codewords.push(byte);
        }
        var pads = [0xEC, 0x11], p = 0;
        while (codewords.length < capacity) codewords.push(pads[p++ % 2]);
        return codewords;
    }

    // تقسیم به بلوک‌ها، محاسبه تصحیح هر بلوک و درهم‌چینی نهایی
    function interleave(dataCodewords, version) {
        var v = VERSIONS[version - 1];
        var divisor = rsDivisor(v[1]);
        var blocks = [], offset = 0;
        [[v[2], v[3]], [v[4], v[5]]].forEach(function (group) {
            for (var i = 0; i < group[0]; i++) {
                var block = dataCodewords.slice(offset, offset + group[1]);
                offset += group[1];
                blocks.push({ data: block, ecc: rsRemainder(block, divisor) });
            }
        });
        var result = [];
        var maxData = Math.max(v[3], v[5]);
        for (var i = 0; i < maxData; i++) {
            blocks.forEach(function (b) { if (i < b.data.length) result.push(b.data[i]); });
        }
        for (var k = 0; k < v[1]; k++) {
            blocks.forEach(function (b) { result.push(b.ecc[k]); });
        }
        return result;
    }

    function makeMatrix(version) {
        var size = version * 4 + 17;
        var modules = [], isFunction = [];
        for (var y = 0; y < size; y++) {
            modules.push(new Array(size).fill(false));
            isFunction.push(new Array(size).fill(false));
        }
        function set(x, y, dark) {
            if (0 <= x && x < size && 0 <= y && y < size) {
                modules[y][x] = dark;
                isFunction[y][x] = true;
            }
        }
        // الگوهای زمان‌بندی
        for (var i = 0; i < size; i++) {
            set(6, i, i % 2 === 0);
            set(i, 6, i % 2 === 0);
        }
        // سه چشم گوشه با حاشیه سفید
        function finder(cx, cy) {
            for (var dy = -4; dy <= 4; dy++) {
                for (var dx = -4; dx <= 4; dx++) {
                    var dist = Math.max(Math.abs(dx), Math.abs(dy));
                    set(cx + dx, cy + dy, dist !== 2 && dist !== 4);
                }
            }
        }
        finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
        // الگوهای تراز
        var centers = ALIGN[version - 1];
        centers.forEach(function (cy) {
            centers.forEach(function (cx) {
                var nearCorner = (cx === centers[0] && cy === centers[0]) ||
                    (cx === centers[0] && cy === centers[centers.length - 1]) ||
                    (cx === centers[centers.length - 1] && cy === centers[0]);
                if (nearCorner && centers.length > 1) return;
                for (var dy = -2; dy <= 2; dy++) {
                    for (var dx = -2; dx <= 2; dx++) {
                        set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
                    }
                }
            });
        });
        // رزرو ناحیه اطلاعات قالب (مقدار واقعی بعد از انتخاب ماسک نوشته می‌شود)
        for (var k = 0; k < 9; k++) { set(8, k, true); set(k, 8, true); }
        for (var m = 0; m < 8; m++) { set(size - 1 - m, 8, true); set(8, size - 1 - m, true); }
        set(8, size - 8, true); // ماژول تیره همیشگی
        // اطلاعات نسخه برای نسخه ۷ به بالا
        if (version >= 7) {
            var rem = version;
            for (var n = 0; n < 12; n++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
            var bits = (version << 12) | (rem & 0xFFF);
            for (var t = 0; t < 18; t++) {
                var bit = ((bits >>> t) & 1) !== 0;
                set(size - 11 + (t % 3), Math.floor(t / 3), bit);
                set(Math.floor(t / 3), size - 11 + (t % 3), bit);
            }
        }
        return { size: size, modules: modules, isFunction: isFunction };
    }

    function placeData(matrix, codewords, version) {
        var size = matrix.size;
        var bits = [];
        codewords.forEach(function (cw) {
            for (var i = 7; i >= 0; i--) bits.push((cw >>> i) & 1);
        });
        for (var r = 0; r < REMAINDER[version - 1]; r++) bits.push(0);
        var idx = 0;
        for (var right = size - 1; right >= 1; right -= 2) {
            if (right === 6) right = 5;
            for (var vert = 0; vert < size; vert++) {
                for (var j = 0; j < 2; j++) {
                    var x = right - j;
                    var upward = ((right + 1) & 2) === 0;
                    var y = upward ? size - 1 - vert : vert;
                    if (!matrix.isFunction[y][x] && idx < bits.length) {
                        matrix.modules[y][x] = bits[idx++] === 1;
                    }
                }
            }
        }
    }

    function maskBit(mask, x, y) {
        switch (mask) {
            case 0: return (x + y) % 2 === 0;
            case 1: return y % 2 === 0;
            case 2: return x % 3 === 0;
            case 3: return (x + y) % 3 === 0;
            case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
            case 5: { var p = x * y; return p % 2 + p % 3 === 0; }
            case 6: { var q = x * y; return (q % 2 + q % 3) % 2 === 0; }
            case 7: return ((x + y) % 2 + (x * y) % 3) % 2 === 0;
        }
        return false;
    }

    function drawFormat(matrix, mask) {
        var size = matrix.size;
        var data = mask; // سطح M یعنی بیت‌های ۰۰، پس داده قالب همان شماره ماسک است
        var rem = data;
        for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
        var bits = ((data << 10) | (rem & 0x3FF)) ^ 0x5412;
        function bit(n) { return ((bits >>> n) & 1) !== 0; }
        var k;
        for (k = 0; k <= 5; k++) matrix.modules[k][8] = bit(k);
        matrix.modules[7][8] = bit(6);
        matrix.modules[8][8] = bit(7);
        matrix.modules[8][7] = bit(8);
        for (k = 9; k < 15; k++) matrix.modules[8][14 - k] = bit(k);
        for (k = 0; k < 8; k++) matrix.modules[8][size - 1 - k] = bit(k);
        for (k = 8; k < 15; k++) matrix.modules[size - 15 + k][8] = bit(k);
        matrix.modules[size - 8][8] = true;
    }

    // امتیاز جریمه برای انتخاب بهترین ماسک (چهار قانون استاندارد)
    function penalty(modules, size) {
        var score = 0, x, y;
        // قانون ۱: رشته‌های هم‌رنگ پنج‌تایی و بیشتر
        function runs(line) {
            var s = 0, runColor = line[0], runLen = 1;
            for (var i = 1; i <= line.length; i++) {
                if (i < line.length && line[i] === runColor) { runLen++; }
                else {
                    if (runLen >= 5) s += 3 + (runLen - 5);
                    if (i < line.length) { runColor = line[i]; runLen = 1; }
                }
            }
            return s;
        }
        for (y = 0; y < size; y++) {
            score += runs(modules[y]);
            var col = [];
            for (x = 0; x < size; x++) col.push(modules[x][y]);
            score += runs(col);
        }
        // قانون ۲: بلوک‌های ۲×۲ هم‌رنگ
        for (y = 0; y < size - 1; y++) {
            for (x = 0; x < size - 1; x++) {
                var c = modules[y][x];
                if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) score += 3;
            }
        }
        // قانون ۳: الگوی شبیه چشم با چهار ماژول سفید کنارش
        function finderLike(line) {
            var s = 0;
            for (var i = 0; i + 7 <= line.length; i++) {
                var pat = line[i] && !line[i + 1] && line[i + 2] && line[i + 3] && line[i + 4] && !line[i + 5] && line[i + 6];
                if (!pat) continue;
                var before = i >= 4 && !line[i - 1] && !line[i - 2] && !line[i - 3] && !line[i - 4];
                var after = i + 11 <= line.length && !line[i + 7] && !line[i + 8] && !line[i + 9] && !line[i + 10];
                if (before || after) s += 40;
            }
            return s;
        }
        for (y = 0; y < size; y++) {
            score += finderLike(modules[y]);
            var col2 = [];
            for (x = 0; x < size; x++) col2.push(modules[x][y]);
            score += finderLike(col2);
        }
        // قانون ۴: نسبت ماژول‌های تیره به کل
        var dark = 0;
        modules.forEach(function (row) { row.forEach(function (c) { if (c) dark++; }); });
        var percent = dark * 100 / (size * size);
        score += Math.floor(Math.abs(percent - 50) / 5) * 10;
        return score;
    }

    // ساخت کد QR از متن؛ اگر متن از ظرفیت نسخه ۱۰ بیشتر باشد null برمی‌گرداند
    function encode(text) {
        var bytes = Array.from(new TextEncoder().encode(text));
        var version = 0;
        for (var v = 1; v <= 10; v++) {
            if (bytes.length <= byteCapacity(v)) { version = v; break; }
        }
        if (!version) return null;
        var codewords = interleave(makeDataCodewords(bytes, version), version);
        var best = null, bestScore = Infinity;
        for (var mask = 0; mask < 8; mask++) {
            var matrix = makeMatrix(version);
            placeData(matrix, codewords, version);
            for (var y = 0; y < matrix.size; y++) {
                for (var x = 0; x < matrix.size; x++) {
                    if (!matrix.isFunction[y][x] && maskBit(mask, x, y)) {
                        matrix.modules[y][x] = !matrix.modules[y][x];
                    }
                }
            }
            drawFormat(matrix, mask);
            var score = penalty(matrix.modules, matrix.size);
            if (score < bestScore) { bestScore = score; best = matrix; }
        }
        return { version: version, size: best.size, modules: best.modules };
    }

    // خروجی SVG به صورت رشته؛ حاشیه سفید چهار ماژولی دور کد
    function toSvg(text, dark, light) {
        var qr = encode(text);
        if (!qr) return null;
        var border = 4, dim = qr.size + border * 2;
        var path = '';
        for (var y = 0; y < qr.size; y++) {
            for (var x = 0; x < qr.size; x++) {
                if (qr.modules[y][x]) path += 'M' + (x + border) + ' ' + (y + border) + 'h1v1h-1z';
            }
        }
        return '<svg viewBox="0 0 ' + dim + ' ' + dim + '" ' +
            'shape-rendering="crispEdges" role="img" aria-label="QR">' +
            '<rect width="' + dim + '" height="' + dim + '" fill="' + (light || '#ffffff') + '"/>' +
            '<path d="' + path + '" fill="' + (dark || '#111111') + '"/></svg>';
    }

    return { encode: encode, toSvg: toSvg, byteCapacity: byteCapacity };
})();

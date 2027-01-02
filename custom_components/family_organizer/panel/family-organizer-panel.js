//#region node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, _ = g ? g.emptyScript : "", ee = h.reactiveElementPolyfillSupport, v = (e, t) => e, te = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? _ : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, y = (e, t) => !l(e, t), ne = {
	attribute: !0,
	type: String,
	converter: te,
	reflect: !1,
	useDefault: !1,
	hasChanged: y
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var b = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ne) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? ne;
	}
	static _$Ei() {
		if (this.hasOwnProperty(v("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(v("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(v("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? te : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? te : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? y)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
b.elementStyles = [], b.shadowRootOptions = { mode: "open" }, b[v("elementProperties")] = /* @__PURE__ */ new Map(), b[v("finalized")] = /* @__PURE__ */ new Map(), ee?.({ ReactiveElement: b }), (h.reactiveElementVersions ??= []).push("2.1.2");
//#endregion
//#region node_modules/lit-html/lit-html.js
var x = globalThis, re = (e) => e, ie = x.trustedTypes, ae = ie ? ie.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, oe = "$lit$", S = `lit$${Math.random().toFixed(9).slice(2)}$`, se = "?" + S, ce = `<${se}>`, C = document, w = () => C.createComment(""), T = (e) => e === null || typeof e != "object" && typeof e != "function", le = Array.isArray, ue = (e) => le(e) || typeof e?.[Symbol.iterator] == "function", de = "[ 	\n\f\r]", fe = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, pe = /-->/g, me = />/g, he = RegExp(`>|${de}(?:([^\\s"'>=/]+)(${de}*=${de}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ge = /'/g, _e = /"/g, ve = /^(?:script|style|textarea|title)$/i, ye = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), E = ye(1), be = ye(2), D = Symbol.for("lit-noChange"), O = Symbol.for("lit-nothing"), xe = /* @__PURE__ */ new WeakMap(), k = C.createTreeWalker(C, 129);
function Se(e, t) {
	if (!le(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ae === void 0 ? t : ae.createHTML(t);
}
var Ce = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = fe;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === fe ? c[1] === "!--" ? o = pe : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = he) : (ve.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = he) : o = me : o === he ? c[0] === ">" ? (o = i ?? fe, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? he : c[3] === "\"" ? _e : ge) : o === _e || o === ge ? o = he : o === pe || o === me ? o = fe : (o = he, i = void 0);
		let d = o === he && e[t + 1].startsWith("/>") ? " " : "";
		a += o === fe ? n + ce : l >= 0 ? (r.push(s), n.slice(0, l) + oe + n.slice(l) + S + d) : n + S + (l === -2 ? t : d);
	}
	return [Se(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, we = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Ce(t, n);
		if (this.el = e.createElement(l, r), k.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = k.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(oe)) {
					let t = u[o++], n = i.getAttribute(e).split(S), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Oe : r[1] === "?" ? ke : r[1] === "@" ? Ae : De
					}), i.removeAttribute(e);
				} else e.startsWith(S) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (ve.test(i.tagName)) {
					let e = i.textContent.split(S), t = e.length - 1;
					if (t > 0) {
						i.textContent = ie ? ie.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], w()), k.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], w());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === se) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(S, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += S.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = C.createElement("template");
		return n.innerHTML = e, n;
	}
};
function A(e, t, n = e, r) {
	if (t === D) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = T(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = A(e, i._$AS(e, t.values), i, r)), t;
}
var Te = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? C).importNode(t, !0);
		k.currentNode = r;
		let i = k.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Ee(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new je(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = k.nextNode(), a++);
		}
		return k.currentNode = C, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Ee = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = O, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = A(this, e, t), T(e) ? e === O || e == null || e === "" ? (this._$AH !== O && this._$AR(), this._$AH = O) : e !== this._$AH && e !== D && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? ue(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== O && T(this._$AH) ? this._$AA.nextSibling.data = e : this.T(C.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = we.createElement(Se(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Te(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = xe.get(e.strings);
		return t === void 0 && xe.set(e.strings, t = new we(e)), t;
	}
	k(t) {
		le(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(w()), this.O(w()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = re(e).nextSibling;
			re(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, De = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = O, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = O;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = A(this, e, t, 0), a = !T(e) || e !== this._$AH && e !== D, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = A(this, r[n + o], t, o), s === D && (s = this._$AH[o]), a ||= !T(s) || s !== this._$AH[o], s === O ? e = O : e !== O && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === O ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Oe = class extends De {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === O ? void 0 : e;
	}
}, ke = class extends De {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== O);
	}
}, Ae = class extends De {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = A(this, e, t, 0) ?? O) === D) return;
		let n = this._$AH, r = e === O && n !== O || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== O && (n === O || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, je = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		A(this, e);
	}
}, Me = {
	M: oe,
	P: S,
	A: se,
	C: 1,
	L: Ce,
	R: Te,
	D: ue,
	V: A,
	I: Ee,
	H: De,
	N: ke,
	U: Ae,
	B: Oe,
	F: je
}, Ne = x.litHtmlPolyfillSupport;
Ne?.(we, Ee), (x.litHtmlVersions ??= []).push("3.3.3");
var Pe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Ee(t.insertBefore(w(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Fe = globalThis, j = class extends b {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Pe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return D;
	}
};
j._$litElement$ = !0, j.finalized = !0, Fe.litElementHydrateSupport?.({ LitElement: j });
var Ie = Fe.litElementPolyfillSupport;
Ie?.({ LitElement: j }), (Fe.litElementVersions ??= []).push("4.2.2");
//#endregion
//#region node_modules/@lit/reactive-element/decorators/property.js
var Le = {
	attribute: !0,
	type: String,
	converter: te,
	reflect: !1,
	hasChanged: y
}, Re = (e = Le, t, n) => {
	let { kind: r, metadata: i } = n, a = globalThis.litPropertyMetadata.get(i);
	if (a === void 0 && globalThis.litPropertyMetadata.set(i, a = /* @__PURE__ */ new Map()), r === "setter" && ((e = Object.create(e)).wrapped = !0), a.set(n.name, e), r === "accessor") {
		let { name: r } = n;
		return {
			set(n) {
				let i = t.get.call(this);
				t.set.call(this, n), this.requestUpdate(r, i, e, !0, n);
			},
			init(t) {
				return t !== void 0 && this.C(r, void 0, e, t), t;
			}
		};
	}
	if (r === "setter") {
		let { name: r } = n;
		return function(n) {
			let i = this[r];
			t.call(this, n), this.requestUpdate(r, i, e, !0, n);
		};
	}
	throw Error("Unsupported decorator location: " + r);
};
function M(e) {
	return (t, n) => typeof n == "object" ? Re(e, t, n) : ((e, t, n) => {
		let r = t.hasOwnProperty(n);
		return t.constructor.createProperty(n, e), r ? Object.getOwnPropertyDescriptor(t, n) : void 0;
	})(e, t, n);
}
//#endregion
//#region node_modules/@lit/reactive-element/decorators/state.js
function N(e) {
	return M({
		...e,
		state: !0,
		attribute: !1
	});
}
//#endregion
//#region node_modules/lit-html/directive.js
var ze = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Be = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Ve = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: He } = Me, Ue = (e) => e, We = (e) => e.strings === void 0, Ge = () => document.createComment(""), Ke = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new He(r.insertBefore(Ge(), i), r.insertBefore(Ge(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = Ue(e).nextSibling;
				Ue(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, qe = (e, t, n = e) => (e._$AI(t, n), e), Je = {}, Ye = (e, t = Je) => e._$AH = t, Xe = (e) => e._$AH, Ze = (e) => {
	e._$AR(), e._$AA.remove();
}, Qe = Be(class extends Ve {
	constructor() {
		super(...arguments), this.key = O;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (Ye(e), this.key = t), n;
	}
}), P = Be(class extends Ve {
	constructor(e) {
		if (super(e), e.type !== ze.PROPERTY && e.type !== ze.ATTRIBUTE && e.type !== ze.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!We(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === D || t === O) return t;
		let n = e.element, r = e.name;
		if (e.type === ze.PROPERTY) {
			if (t === n[r]) return D;
		} else if (e.type === ze.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return D;
		} else if (e.type === ze.ATTRIBUTE && n.getAttribute(r) === t + "") return D;
		return Ye(e), t;
	}
}), F = (e) => `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`, I = (e) => /* @__PURE__ */ new Date(`${e}T12:00:00`);
function L(e, t) {
	let n = I(e);
	return n.setDate(n.getDate() + t), F(n);
}
function $e(e, t, n) {
	if (t !== "month") return L(e, n * (t === "week" ? 7 : t === "list" ? 14 : 1));
	let r = I(e), i = r.getDate();
	r.setDate(1), r.setMonth(r.getMonth() + n);
	let a = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
	return r.setDate(Math.min(i, a)), F(r);
}
function et(e) {
	try {
		return new Intl.DateTimeFormat(e || navigator.language).resolvedOptions().locale;
	} catch {
		return "en";
	}
}
function tt(e, t = "en") {
	if (e === "sunday") return 0;
	if (e === "monday") return 1;
	try {
		let e = new Intl.Locale(t);
		return (e.getWeekInfo?.() || e.weekInfo)?.firstDay % 7 || 0;
	} catch {
		return 1;
	}
}
function nt(e, t = 1) {
	return L(e, -((I(e).getDay() - t + 7) % 7));
}
function rt(e, t, n = 1) {
	if (t === "day") return [e];
	if (t === "list") return Array.from({ length: 14 }, (t, n) => L(e, n));
	let r = nt(t === "month" ? `${e.slice(0, 7)}-01` : e, n);
	return Array.from({ length: t === "month" ? 42 : 7 }, (e, t) => L(r, t));
}
function R(e) {
	if (!Number.isFinite(e)) return "—";
	let t = Math.floor(e), n = e - t, r = [
		[.25, "¼"],
		[1 / 3, "⅓"],
		[.5, "½"],
		[2 / 3, "⅔"],
		[.75, "¾"]
	].find(([e]) => Math.abs(n - e) < .008);
	return r ? `${t || ""}${r[1]}` : String(Math.round(e * 1e3) / 1e3);
}
function it(e, t) {
	return e === "parent_admin" || e === "parent" || e === "child" && [
		"manage_calendar_own",
		"manage_groceries",
		"manage_todos",
		"manage_meal_plan",
		"complete_own_chores",
		"manage_recipes",
		"manage_journal"
	].includes(t);
}
function at(e, t, n) {
	if (!e) return !1;
	if (e.is_admin) return !0;
	let r = t.find((t) => (t.user_id || t.ha_user_id) === e.id);
	return r?.role === "parent_admin" && r.permissions?.[n] !== !1;
}
function ot(e) {
	return Object.fromEntries([
		"title",
		"start",
		"end",
		"all_day",
		"person_ids",
		"description",
		"location",
		"recurrence",
		"exdates",
		"source_id",
		"external_id",
		"shared",
		"reminder_minutes",
		"reminder_time",
		"notify_to",
		"category",
		"contact_id",
		"travel_notify",
		"travel_minutes",
		"prep_minutes"
	].filter((t) => e[t] !== void 0).map((t) => [t, e[t]]));
}
function st(e) {
	return {
		...Object.fromEntries([
			"all_day",
			"person_ids",
			"description",
			"location",
			"recurrence",
			"shared",
			"category",
			"reminder_minutes",
			"reminder_time",
			"notify_to",
			"contact_id",
			"travel_notify",
			"travel_minutes",
			"prep_minutes"
		].filter((t) => e[t] !== void 0).map((t) => [t, e[t]])),
		title: `${e.title} (copy)`,
		start: e.occurrence_start || e.start,
		end: e.occurrence_end || e.end
	};
}
function ct(e, t, n, r = !1) {
	let i = r && n ? n : t;
	return e.find((e) => e.id === i)?.id || e.find((e) => e.id === n)?.id || e[0]?.id || "default";
}
function lt(e, t) {
	let n = String(e || "").match(/^(?:(\d{4})-)?(\d{2})-(\d{2})$/);
	if (!n) return;
	let [, r, i, a] = n, o = `${t.slice(0, 4)}-${i}-${a}`;
	o < t && (o = `${Number(t.slice(0, 4)) + 1}-${i}-${a}`);
	let s = Math.round((I(o).getTime() - I(t).getTime()) / 864e5);
	return {
		date: o,
		days: s,
		age: r ? Number(o.slice(0, 4)) - Number(r) : void 0
	};
}
function ut(e) {
	let t = e.match(/^#fo\/(today|calendar|lists|chores|recipes|treasury|contacts|finance|analysis|purchases|settings|groceries|todos|birthdays)(?:\/(.+))?$/);
	if (!t) return;
	let n = ["groceries", "todos"].includes(t[1]) ? "lists" : t[1] === "birthdays" ? "contacts" : t[1];
	try {
		return {
			page: n,
			recipeId: t[1] === "recipes" ? decodeURIComponent(t[2] || "") : "",
			malformed: !1
		};
	} catch {
		return {
			page: n,
			recipeId: "",
			malformed: !0
		};
	}
}
var dt = "book";
function ft(e, t = 10) {
	return t > 0 ? e.slice(-t).reverse() : [];
}
function pt(e, t) {
	let n = new Set(t.map((e) => e.id)), r = [], i = /* @__PURE__ */ new Set(), a = (e, n) => {
		if (i.has(e.id)) return;
		i.add(e.id);
		let o = [...n, String(e.name || "")];
		r.push({
			id: e.id,
			title: o.join(" / ")
		}), t.filter((t) => t.parent_id === e.id).forEach((e) => a(e, o));
	};
	t.filter((e) => !e.parent_id || !n.has(e.parent_id)).forEach((e) => a(e, [])), t.forEach((e) => a(e, []));
	let o = (e, t) => String(e.title || "").localeCompare(String(t.title || ""), void 0, { sensitivity: "base" }), s = r.map((t) => ({
		...t,
		recipes: e.filter((e) => (e.category_ids || []).includes(t.id)).sort(o)
	})).filter((e) => e.recipes.length), c = e.filter((e) => !(e.category_ids || []).some((e) => n.has(e))).sort(o);
	return c.length && s.push({
		id: "",
		title: "",
		recipes: c
	}), s;
}
function mt(e, t, n) {
	let r = (e.completed || []).map((e) => e.length > 10 ? F(new Date(e)) : e).filter((e) => e <= t).sort().at(-1);
	return !r || t === r || t >= n(r);
}
function ht(e, t, n = !1) {
	let r = String(e.created || e.due_date || t).slice(0, 10);
	if (t < r) return !1;
	let i = I(t);
	if (!e.schedule || e.schedule === "once") return t === (e.due_date || r);
	if (n) return !1;
	if (e.schedule === "daily") return !0;
	if (e.schedule === "weekly") {
		let n = (e.weekdays || []).map(Number);
		return n.length ? n.includes((i.getDay() + 6) % 7) : mt(e, t, (e) => L(e, 7));
	}
	if (String(e.schedule).startsWith("weekly:")) return String(e.schedule).split(":")[1].split(",").includes(i.toLocaleDateString("en", { weekday: "long" }).toLowerCase());
	if (e.schedule === "monthly") return e.month_day ? i.getDate() === Number(e.month_day) : mt(e, t, (e) => $e(e, "month", 1));
	let a = Math.max(1, Number(e.interval_days || String(e.schedule).split(":")[1]) || 1);
	return Math.round((Date.UTC(i.getFullYear(), i.getMonth(), i.getDate()) - Date.UTC(I(r).getFullYear(), I(r).getMonth(), I(r).getDate())) / 864e5) % a === 0;
}
function gt(e) {
	return e.assignee_ids || (e.assignee_id ? [e.assignee_id] : []);
}
function _t(e) {
	let t = gt(e);
	return e.is_free || !t.length ? "" : e.rotate ? t[(Number(e.rotation_index) || 0) % t.length] : t.length === 1 ? t[0] : "";
}
function vt(e, t) {
	return e.is_free ? !1 : e.rotate ? _t(e) === t : gt(e).includes(t);
}
function yt(e, t, n) {
	let r = n.filter((n) => n.chore_id === e.id && !n.adjustment && F(new Date(n.completed_at)) === t);
	return e.continuous ? r.find((e) => Date.now() - new Date(e.completed_at).getTime() < 2e4) : r[0];
}
var bt = {
	morning: {
		start: "07:00",
		end: "11:59"
	},
	afternoon: {
		start: "12:00",
		end: "17:59"
	},
	evening: {
		start: "18:00",
		end: "23:59"
	}
};
function xt(e, t, n = /* @__PURE__ */ new Date(), r = bt, i = !1) {
	if (i) return "done";
	let a = F(n), o = n.toTimeString().slice(0, 5), s = !!e.is_free;
	if (s && e.expires_at && a > String(e.expires_at).slice(0, 10)) return "expired";
	let c = r[e.daypart || "custom"], l = c?.start || void 0, u = c?.end || void 0, d = e.due_time || u;
	if (t > a || t === a && l && o < l) return "upcoming";
	if (t < a || d && o > d) {
		if (e.retry_allowed) {
			let r = Number(e.retry_minutes || 60), i = /* @__PURE__ */ new Date(`${t}T${d || "23:59"}:00`);
			if (n <= new Date(i.getTime() + r * 6e4)) return "retry";
		}
		return s ? "expired" : "late";
	}
	return "active";
}
var St = [
	"SU",
	"MO",
	"TU",
	"WE",
	"TH",
	"FR",
	"SA"
];
function Ct(e) {
	if (!e) return !1;
	let t = e.replace(/^RRULE:/, "").split(";").filter(Boolean);
	if (t.some((e) => !/^[A-Z]+=[^=]+$/.test(e))) return !0;
	let n = Object.fromEntries(t.map((e) => e.split("="))), r = [
		"FREQ",
		"INTERVAL",
		"COUNT",
		"UNTIL",
		"BYDAY",
		"BYMONTH",
		"BYMONTHDAY",
		"WKST"
	];
	return Object.keys(n).length !== t.length || Object.keys(n).some((e) => !r.includes(e)) || ![
		"DAILY",
		"WEEKLY",
		"MONTHLY",
		"YEARLY"
	].includes(n.FREQ) || ["INTERVAL", "COUNT"].some((e) => n[e] && !/^[1-9]\d*$/.test(n[e])) || n.UNTIL && !/^\d{8}(T\d{6}Z?)?$/.test(n.UNTIL) || n.WKST && !St.includes(n.WKST) || n.BYMONTH && n.BYMONTH.split(",").some((e) => !/^\d+$/.test(e) || Number(e) < 1 || Number(e) > 12) || n.BYMONTHDAY && n.BYMONTHDAY.split(",").some((e) => !/^-?\d+$/.test(e) || Number(e) === 0 || Math.abs(Number(e)) > 31) || n.BYDAY && n.BYDAY.split(",").some((e) => !/^(-?[1-5])?(SU|MO|TU|WE|TH|FR|SA)$/.test(e) || /\d/.test(e) && !["MONTHLY", "YEARLY"].includes(n.FREQ)) ? !0 : n.FREQ === "YEARLY" && !!(n.BYDAY || n.BYMONTHDAY) && !n.BYMONTH;
}
function wt(e, t = 15) {
	let n = e.reminder_minutes, r = n == null || n === "" ? e.all_day ? -1 : t : Number(n);
	return r >= 0 ? r : void 0;
}
function Tt(e, t = bt) {
	if (e.alarm_time) return String(e.alarm_time);
	let n = e.due_time || t[e.daypart]?.end;
	if (!e.alarm_enabled || !n) return "09:00";
	let [r, i] = String(n).split(":").map(Number), a = Math.max(0, r * 60 + i - Math.max(1, Number(e.alarm_minutes) || 30));
	return `${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`;
}
function Et(e, t, n) {
	let r = /* @__PURE__ */ new Date(`${t}T00:00:00`), i = /* @__PURE__ */ new Date(`${L(n, 1)}T00:00:00`), a = [];
	for (let t of e) {
		let e = new Date(t.start?.length === 10 ? `${t.start}T00:00:00` : t.start), n = new Date(t.end?.length === 10 ? `${t.end}T00:00:00` : t.end || t.start);
		if (!Number.isFinite(e.getTime())) continue;
		let o = Math.max(0, n.getTime() - e.getTime()) || (t.all_day ? 864e5 : 0), s = Object.fromEntries(String(t.recurrence || "").replace(/^RRULE:/, "").split(";").filter(Boolean).map((e) => e.split("="))), c = !Ct(t.recurrence), l = (s) => {
			let l = new Date(s.getTime() + o);
			if (t.all_day) {
				let t = Math.max(1, Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())) / 864e5));
				l.setTime(s.getTime()), l.setDate(l.getDate() + t);
			}
			s < i && (l > r || s >= r) && ((t.exdates || []).some((e) => e === F(s) || new Date(e).getTime() === s.getTime()) || a.push({
				...t,
				occurrence_start: s.toISOString(),
				occurrence_end: l.toISOString(),
				unsupported_recurrence: !c
			}));
		};
		if (!s.FREQ || !c) {
			l(e);
			continue;
		}
		let u = Math.max(1, Number(s.INTERVAL) || 1), d = Number(s.COUNT) || Infinity, f = s.UNTIL ? new Date(s.UNTIL.replace(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/, (e, t, n, r, i, a, o, s) => `${t}-${n}-${r}T${i || "23"}:${a || "59"}:${o || "59"}${s || ""}`)) : i, p = s.BYDAY?.split(",") || [], m = s.BYMONTH?.split(",").map(Number), h = s.BYMONTHDAY?.split(",").map(Number), g = 0, _ = new Date(e);
		for (let t = 0; t < 5e4 && _ < i && _ <= f && g < d; t++, _.setDate(_.getDate() + 1)) {
			let t = F(_), n = F(e), r = Math.round((Date.UTC(_.getFullYear(), _.getMonth(), _.getDate()) - Date.UTC(e.getFullYear(), e.getMonth(), e.getDate())) / 864e5), i = (_.getFullYear() - e.getFullYear()) * 12 + _.getMonth() - e.getMonth(), a = s.WKST ? Math.max(0, St.indexOf(s.WKST)) : 1, o = Math.round((I(nt(t, a)).getTime() - I(nt(n, a)).getTime()) / 6048e5), c = s.FREQ === "DAILY" ? r % u === 0 : s.FREQ === "WEEKLY" ? o % u === 0 : s.FREQ === "MONTHLY" ? i % u === 0 : (_.getFullYear() - e.getFullYear()) % u === 0;
			m ? c &&= m.includes(_.getMonth() + 1) : s.FREQ === "YEARLY" && (c &&= _.getMonth() === e.getMonth());
			let d = new Date(_.getFullYear(), _.getMonth() + 1, 0).getDate();
			h && (c &&= h.some((e) => _.getDate() === (e > 0 ? e : d + e + 1))), p.length ? c &&= p.some((e) => {
				let t = e.match(/^(-?\d+)?([A-Z]{2})$/);
				if (!t || St[_.getDay()] !== t[2]) return !1;
				if (!t[1]) return !0;
				let n = Number(t[1]);
				return n > 0 ? Math.ceil(_.getDate() / 7) === n : -Math.ceil((d - _.getDate() + 1) / 7) === n;
			}) : s.FREQ === "WEEKLY" && (c &&= _.getDay() === e.getDay()), !h && !p.length && ["MONTHLY", "YEARLY"].includes(s.FREQ) && (c &&= _.getDate() === e.getDate()), c && (g++, l(new Date(_)));
		}
	}
	return a.sort((e, t) => e.occurrence_start.localeCompare(t.occurrence_start));
}
function Dt(e, t) {
	return e?.length ? e.map((e) => ({
		id: e.id,
		label: e.name,
		icon: e.icon || "🗒",
		color: e.color || "#64748b"
	})) : [
		{
			id: "work",
			label: t("Work", "Werk"),
			icon: "💼",
			color: "#f59e0b"
		},
		{
			id: "school",
			label: t("School", "School"),
			icon: "🎒",
			color: "#3b82f6"
		},
		{
			id: "sport",
			label: t("Sport", "Sport"),
			icon: "🏋",
			color: "#10b981"
		},
		{
			id: "family",
			label: t("Family", "Gezin"),
			icon: "👪",
			color: "#ec4899"
		},
		{
			id: "home",
			label: t("Home", "Thuis"),
			icon: "🏠",
			color: "#8b5cf6"
		},
		{
			id: "other",
			label: t("Other", "Overig"),
			icon: "🗒",
			color: "#64748b"
		}
	];
}
function z(e, t) {
	let n = (/* @__PURE__ */ new Date(`${t}T00:00:00`)).getTime(), r = (/* @__PURE__ */ new Date(`${L(t, 1)}T00:00:00`)).getTime();
	return e.filter((e) => {
		let t = new Date(e.occurrence_start || e.start).getTime(), i = new Date(e.occurrence_end || e.end || e.start).getTime();
		return t < r && (i > n || t >= n && t === i);
	});
}
function Ot(e) {
	let t = [...e].sort((e, t) => e.occurrence_start.localeCompare(t.occurrence_start)), n = [], r = [], i = [], a = 0, o = () => {
		r.forEach((e) => e.columns = i.length), n.push(...r), r = [], i = [], a = 0;
	};
	for (let e of t) {
		let t = new Date(e.occurrence_start).getTime(), n = Math.max(t + 18e5, new Date(e.occurrence_end).getTime());
		r.length && t >= a && o();
		let s = i.findIndex((e) => e <= t);
		s < 0 && (s = i.length), i[s] = n, a = Math.max(a, n), r.push({
			event: e,
			lane: s,
			columns: 1
		});
	}
	return o(), n;
}
var kt = (e, t, n) => e === "true" || e !== "false" && !!n && Array.isArray(t) && t.includes(n), At = {
	info: "var(--blue,#60a5fa)",
	run: "var(--orange,#f0a15e)",
	done: "var(--green,#4ade80)",
	warn: "#e0932f",
	bad: "#e5484d"
}, jt = class extends j {
	constructor(...e) {
		super(...e), this.news = [], this.chips = [], this.language = "en", this.twelve = !1, this.newsTitle = "", this.babycam = !1, this.dark = !1, this.now = /* @__PURE__ */ new Date(), this.timer = 0, this.away = (e) => {
			this.open && !e.composedPath().includes(this) && (this.open = void 0);
		};
	}
	static {
		this.properties = {
			hass: { attribute: !1 },
			news: { attribute: !1 },
			chips: { attribute: !1 },
			language: {},
			twelve: { type: Boolean },
			newsTitle: { attribute: "news-title" },
			babycam: { type: Boolean },
			dark: { type: Boolean },
			now: { state: !0 },
			open: { state: !0 }
		};
	}
	s(e, t) {
		return this.language.startsWith("nl") ? t : e;
	}
	connectedCallback() {
		super.connectedCallback(), this.timer = window.setInterval(() => {
			let e = /* @__PURE__ */ new Date();
			e.getMinutes() !== this.now.getMinutes() && (this.now = e);
		}, 5e3), window.addEventListener("click", this.away);
	}
	disconnectedCallback() {
		clearInterval(this.timer), window.removeEventListener("click", this.away), super.disconnectedCallback();
	}
	willUpdate(e) {
		e.has("chips") && this.open && !this.chips.some((e) => e.key === this.open && e.list?.length) && (this.open = void 0);
	}
	go(e) {
		history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } }));
	}
	more(e) {
		this.dispatchEvent(new CustomEvent("hass-more-info", {
			bubbles: !0,
			composed: !0,
			detail: { entityId: e }
		}));
	}
	pick(e) {
		if ("list" in e && e.list?.length) {
			this.open = this.open === e.key ? void 0 : e.key;
			return;
		}
		"path" in e && e.path ? this.go(e.path) : e.entity && this.more(e.entity);
	}
	render() {
		let e = this.now.getHours(), t = e < 6 ? this.s("Good night", "Goedenacht") : e < 12 ? this.s("Good morning", "Goedemorgen") : e < 18 ? this.s("Good afternoon", "Goedemiddag") : this.s("Good evening", "Goedenavond"), n = this.now.toLocaleTimeString(this.language, {
			hour: this.twelve ? "numeric" : "2-digit",
			minute: "2-digit",
			...this.twelve ? { hour12: !0 } : { hourCycle: "h23" }
		}), r = this.news.slice(0, 3), i = this.news.length - r.length;
		return E`<header class=${`bar ${this.babycam ? "with-baby" : ""}`}>
      <div class="when"><div class="hello">${t}</div><div class="clock"><time datetime=${this.now.toISOString()}>${n}</time><span>${this.now.toLocaleDateString(this.language, {
			weekday: "long",
			day: "numeric",
			month: "long"
		})}</span></div></div>
      <div class="news" role="list" aria-label=${this.newsTitle}>${r.map((e) => E`<button role="listitem" class="item" style=${`--tone:${At[e.tone]}`} ?disabled=${!e.path && !e.entity} @click=${() => this.pick(e)}><span class="dot"><ha-icon icon=${e.icon}></ha-icon></span><span class="words"><b>${e.text}</b>${e.detail ? E`<small>${e.detail}</small>` : O}</span></button>`)}${i > 0 ? E`<span class="more">+${i}</span>` : O}</div>
      <div class="chips">${this.chips.map((e) => E`<div class="holder"><button class=${`chip ${e.tone}`} style=${`--tone:${At[e.tone]}`} aria-expanded=${e.list?.length ? this.open === e.key : O} ?disabled=${!e.entity && !e.list?.length} @click=${() => this.pick(e)}><span class="dot"><ha-icon icon=${e.icon}></ha-icon></span><span class="words"><b>${e.text}</b>${e.detail ? E`<small>${e.detail}</small>` : O}</span></button>
        ${this.open === e.key && e.list?.length ? E`<div class="list" role="menu">${e.list.map((e) => E`<button role="menuitem" @click=${() => {
			this.open = void 0, this.more(e.entity);
		}}><span>${e.name}</span>${e.value ? E`<small>${e.value}</small>` : O}</button>`)}</div>` : O}</div>`)}</div>
      ${this.babycam ? E`<button class=${`baby ${this.dark ? "dark" : "light"}`} @click=${() => this.dispatchEvent(new CustomEvent("babycam"))}><ha-icon icon="mdi:baby-face-outline"></ha-icon><b>BABYcam</b></button>` : O}
    </header>`;
	}
	static {
		this.styles = o`
    :host { display:block; container-type:inline-size; color:var(--text); font:14px/1.4 Inter,"Segoe UI",system-ui,-apple-system,sans-serif; }
    .bar { display:grid; grid-template-columns:auto minmax(0,1fr) auto; grid-template-areas:"when news chips"; align-items:center; gap:16px 22px; padding:14px 20px; border:1px solid var(--line); border-radius:22px; background:var(--panel, var(--surface)); box-shadow:var(--shadow, none); }
    .hello { color:var(--muted); font-size:14px; font-weight:500; white-space:nowrap; }
    .clock { display:flex; align-items:baseline; gap:0 12px; flex-wrap:wrap; }
    time { font-size:44px; line-height:1.05; font-weight:700; letter-spacing:-1.5px; font-variant-numeric:tabular-nums; color:transparent; background:var(--clock, linear-gradient(var(--text), var(--text))); -webkit-background-clip:text; background-clip:text; }
    .clock span { color:var(--muted); font-size:15px; font-weight:500; white-space:nowrap; }
    button { display:flex; align-items:center; gap:10px; min-height:52px; padding:7px 14px 7px 7px; border:1px solid var(--line); border-radius:16px; background:var(--row, var(--soft)); color:inherit; font:inherit; text-align:left; cursor:pointer; }
    button:disabled { cursor:default; opacity:1; } button:not(:disabled):hover { border-color:var(--tone); } button:focus-visible { outline:2px solid var(--tone); outline-offset:2px; }
    .dot { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:11px; background:color-mix(in srgb, var(--tone) 20%, transparent); color:var(--tone); } .dot ha-icon { --mdc-icon-size:20px; }
    .words { display:grid; min-width:0; } .words b { font-weight:700; font-size:14px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .words small { color:var(--muted); font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .when { grid-area:when; } .news { grid-area:news; display:flex; gap:8px; min-width:0; overflow-x:auto; scrollbar-width:none; } .news::-webkit-scrollbar { display:none; } .item { flex:1 1 0; min-width:190px; max-width:290px; } .more { align-self:center; color:var(--muted); font-weight:700; }
    .chips { grid-area:chips; display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; } .holder { position:relative; } .chip { min-width:0; max-width:230px; } .holder { flex:none; min-width:0; }
    .chip.warn,.chip.bad { border-color:var(--tone); background:color-mix(in srgb, var(--tone) 14%, var(--row, var(--soft))); }
    .baby { grid-area:baby; align-self:stretch; flex-direction:column; justify-content:center; gap:6px; min-width:132px; min-height:64px; padding:10px 16px; border:0; border-radius:18px; font-size:17px; letter-spacing:.2px; } .baby b { font-weight:800; } .baby ha-icon { --mdc-icon-size:34px; display:inline-grid; place-items:center; } .baby.dark { background:#ffe600; color:#111; } .baby.light { background:#0057ff; color:#fff; } .baby:focus-visible { outline:3px solid var(--text); }
    .with-baby { grid-template-columns:auto minmax(0,1fr) auto auto; grid-template-areas:"when news chips baby"; }
    .list { position:absolute; right:0; top:calc(100% + 6px); z-index:20; display:grid; gap:4px; min-width:230px; max-height:320px; overflow:auto; padding:6px; border:1px solid var(--line); border-radius:14px; background:var(--surface); box-shadow:0 18px 40px rgba(0,0,0,.3); }
    .list button { justify-content:space-between; min-height:42px; padding:6px 12px; border:0; } .list small { color:var(--muted); }
    @container (max-width: 1750px) { .bar { grid-template-columns:auto minmax(0,1fr); grid-template-areas:"when chips" "news news"; } .with-baby { grid-template-columns:auto minmax(0,1fr) auto; grid-template-areas:"when chips baby" "news news baby"; } }
    @container (max-width: 700px) { .bar { grid-template-columns:1fr; grid-template-areas:"when" "news" "chips"; gap:12px; padding:12px 14px; } .with-baby { grid-template-columns:minmax(0,1fr) auto; grid-template-areas:"when baby" "news news" "chips chips"; } .baby { min-width:112px; padding:8px 12px; font-size:16px; } .baby ha-icon { --mdc-icon-size:28px; } .news { flex-direction:column; overflow:visible; } .item { max-width:none; min-width:0; } .item:nth-child(n+3) { display:none; } time { font-size:36px; } .item { flex:1 1 100%; } .chips { flex-wrap:nowrap; justify-content:flex-start; overflow-x:auto; scrollbar-width:none; margin:0 -14px; padding:0 14px 2px; } .holder,.chip { flex:none; } .list { position:fixed; left:14px; right:14px; top:auto; } }
    @media (prefers-reduced-motion: no-preference) { button { transition:border-color .15s; } }
  `;
	}
};
function Mt(e) {
	customElements.get(e) || customElements.define(e, class extends jt {});
}
//#endregion
//#region src/family-news.ts
var Nt = ["unavailable", "unknown"], Pt = (e, t) => t ? String(e[t]?.attributes.friendly_name || t) : "", Ft = Object.fromEntries(Object.entries({
	error: "error failure fault alarm exception power_fail power_failure aborting program_interrupted blocked service actionrequired action_required",
	pause: "pause paused user_paused paused_program delay_paused smart_grid_pause rinse_hold hold stopping",
	wait: "delayedstart delayed_start delay_wait reserved reservation programmed waiting_to_start waiting_for_start delay_countdown smart_delay delay_wash scheduled_start appointing delay waiting scheduled",
	done: "finished finish complete completed done end ended end_of_cycle program_ended process_finished cycle_complete cycle_finished washing_complete drying_complete clean interrupted",
	off: "off power_off inactive not_running not_connected powered_off",
	idle: "idle ready standby stop stopped initial initializing ready_to_start none power_on on_idle setting force_stopped cancel cancelled sleep",
	run: "run start starting running ending in_use active working process_running program_running wash washing main_wash pre_wash prewash mainwash rinse rinsing spin spinning drain draining dry drying pre_drying timed_drying extra_dry anticrease anti_crease anti_wrinkle wrinkle_prevent wrinkle_care refreshing sanitizing hygiene soak soaking softening steam heating heat cooling cool_down detecting weight_sensing sensing filling cycle_filling cycle_rinsing cycle_spinning cycle_washing running_maincycle running_postcycle cleaning"
}).flatMap(([e, t]) => t.split(" ").map((t) => [t, e]))), It = (e) => String(e ?? "").trim().replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase().replace(/[\s.-]+/g, "_"), Lt = (e) => Ft[It(e)];
function Rt(e, t, n) {
	let r = e?.entities?.[n]?.device_id;
	return [n, ...(r ? Object.entries(e.entities).filter(([e, n]) => n?.device_id === r && t[e]).map(([e]) => e) : []).filter((e) => e !== n)];
}
var zt = (e, t) => `${e?.entities?.[t]?.translation_key || ""} ${t.split(".")[1] || ""}`.toLowerCase(), Bt = (e) => e && !Nt.includes(e.state) && e.state !== "" && Number.isFinite(Number(e.state)) ? Number(e.state) : void 0;
function Vt(e) {
	if (!e || Nt.includes(e.state)) return;
	if (e.attributes.device_class === "timestamp") {
		let t = Date.parse(e.state);
		return Number.isFinite(t) ? Math.max(0, (t - Date.now()) / 6e4) : void 0;
	}
	let t = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?$/.exec(e.state.trim());
	if (t) return Number(t[1]) * 60 + Number(t[2]) + (t[3] ? Number(t[3]) / 60 : 0);
	let n = Bt(e);
	if (n === void 0) return;
	let r = String(e.attributes.unit_of_measurement || "min").toLowerCase();
	return n * (/^(s|sec|seconds?)$/.test(r) ? 1 / 60 : /^(h|hr|hours?)$/.test(r) ? 60 : 1);
}
var Ht = [
	"detecting",
	"unknown",
	"none",
	"",
	"off",
	"idle"
];
function Ut(e, t, n) {
	if (!n || !e[n]) return {
		stage: "off",
		ids: n ? [n] : []
	};
	let r = Rt(t, e, n), i = (e) => zt(t, e), a = (e, t = ["sensor"]) => r.find((n) => t.includes(n.split(".")[0]) && e.test(i(n))), o = (t) => !!t && Bt(e[t]) === void 0 && !Nt.includes(e[t].state), s = [a(/(^|_|\s)(state|status|operation_state|operating_state|machine_state|run_state|appliance_state|toestand)(\s|$)/), n].find((e) => e && o(e) && [
		"sensor",
		"binary_sensor",
		"switch",
		"input_boolean"
	].includes(e.split(".")[0])), c = a(/running|in_use|active|draait|bezig/, ["binary_sensor"]), l = r.find((t) => t.startsWith("sensor.") && (e[t].attributes.device_class === "power" || ["W", "kW"].includes(e[t].attributes.unit_of_measurement))), u = "off", d = s ? e[s].state : void 0, f = s?.split(".")[0];
	s && f === "sensor" ? u = Lt(d) || (d === "unknown" || d === "detecting" ? e[c || ""]?.state === "on" ? "run" : "off" : "idle") : s && f === "binary_sensor" && (u = d === "on" ? "run" : "off"), (!s || f === "switch" || f === "binary_sensor" && !c && u === "off") && l ? u = (Bt(e[l]) ?? 0) * (e[l].attributes.unit_of_measurement === "kW" ? 1e3 : 1) > 5 ? "run" : e[n]?.state === "on" ? "idle" : "off" : s && f === "switch" && (u = d === "on" ? "idle" : "off"), u === "off" && c && e[c]?.state === "on" && (u = "run");
	let p = Vt(e[a(/time_remaining|remaining|time_left|remain|resterend|tijd_over|finish|end_time|klaar/) || ""]), m = Bt(e[a(/progress|voortgang/) || ""]), h = (t) => {
		let n = t ? e[t].state : "";
		return t && !Ht.includes(It(n)) && Bt(e[t]) === void 0 ? n : void 0;
	};
	return {
		stage: u,
		ids: r,
		status: s,
		left: u === "run" || u === "pause" || u === "wait" ? p : void 0,
		progress: u === "run" || u === "pause" ? m : u === "done" ? 100 : void 0,
		program: h(a(/(^|_|\s)(program|programme|current_program|active_program|selected_program|programma|cycle_program)(\s|$)/, ["sensor", "select"])),
		phase: h(a(/phase|fase/))
	};
}
var Wt = {
	carbon_dioxide: "co2",
	pm25: "pm25",
	pm10: "pm10",
	volatile_organic_compounds: "voc",
	volatile_organic_compounds_parts: "voc",
	humidity: "humidity",
	aqi: "aqi"
};
function Gt(e) {
	if (!e || !e.entity_id.startsWith("sensor.")) return;
	let t = Wt[e.attributes.device_class];
	if (t) return t;
	let n = e.entity_id.split(".")[1];
	return /(^|_)co2($|_)|carbon_dioxide|koolstofdioxide/.test(n) ? "co2" : /pm2_?5|pm25|fijnstof/.test(n) ? "pm25" : /pm10/.test(n) ? "pm10" : /(^|_)t?voc($|_)/.test(n) ? "voc" : /(^|_)aqi($|_)|air_quality_index/.test(n) ? "aqi" : void 0;
}
function Kt(e, t) {
	return e === "co2" ? [1e3, 1400] : e === "pm25" ? [15, 35] : e === "pm10" ? [45, 100] : e === "aqi" ? [100, 150] : e === "humidity" ? [70, 80] : t === "ppb" ? [500, 1e3] : /mg/.test(t) ? [.5, 1.5] : /µg|ug/.test(t) ? [500, 1500] : [150, 250];
}
function qt(e, t) {
	let n = e[t], r = Gt(n);
	if (!n || !r || Nt.includes(n.state)) return;
	let i = Number(n.state);
	if (!Number.isFinite(i)) return;
	let a = String(n.attributes.unit_of_measurement || ""), [o, s] = Kt(r, a);
	return r === "humidity" && i < 30 ? {
		entity: t,
		kind: r,
		value: i,
		unit: a,
		level: 1,
		low: !0
	} : {
		entity: t,
		kind: r,
		value: i,
		unit: a,
		level: i >= s ? 2 : +(i >= o)
	};
}
function Jt(e, t = []) {
	let n = t.map((t) => qt(e, t)).filter((e) => !!e), r = [
		"co2",
		"pm25",
		"pm10",
		"voc",
		"aqi",
		"humidity"
	], i = [...n].sort((e, t) => t.level - e.level || r.indexOf(e.kind) - r.indexOf(t.kind))[0];
	return {
		level: i?.level ?? 0,
		readings: n,
		worst: i?.level ? i : void 0
	};
}
function Yt(e, t) {
	let n = `${Math.round(e.value * 10) / 10}${e.unit ? e.kind === "humidity" ? "%" : ` ${e.unit}` : ""}`;
	switch (e.kind) {
		case "co2": return {
			name: "CO₂",
			value: n,
			advice: e.level === 2 ? t("Too much CO₂: open a window now", "Te veel CO₂: zet nu een raam open") : t("Ventilate: open a window or turn up the ventilation", "Ventileren: zet een raam open of de ventilatie hoger")
		};
		case "pm25":
		case "pm10": return {
			name: e.kind === "pm25" ? t("Fine dust", "Fijnstof") : "PM10",
			value: n,
			advice: t("Fine dust: turn on the air purifier, and only air out when it is clean outside", "Fijnstof: zet de luchtreiniger aan en lucht alleen als het buiten schoon is")
		};
		case "voc": return {
			name: "VOC",
			value: n,
			advice: t("Ventilate: fumes from cooking, cleaning or paint", "Ventileren: dampen van koken, schoonmaken of verf")
		};
		case "aqi": return {
			name: t("Air quality", "Luchtkwaliteit"),
			value: n,
			advice: t("Ventilate, or turn on the air purifier", "Ventileren of de luchtreiniger aanzetten")
		};
		default: return {
			name: t("Humidity", "Vochtigheid"),
			value: n,
			advice: e.low ? t("Very dry: a humidifier, or heat a bit less", "Erg droog: luchtbevochtiger, of iets minder stoken") : t("Too humid: ventilate or turn on the extractor", "Te vochtig: ventileren of de afzuiging aan")
		};
	}
}
var Xt = (e, t) => e.area && t?.areas?.[e.area]?.name || e.name, Zt = (e) => `${Math.floor(e / 60)}:${String(Math.round(e % 60)).padStart(2, "0")}`, Qt = {
	washer: [
		"Washing machine",
		"Wasmachine",
		"mdi:washing-machine"
	],
	dryer: [
		"Dryer",
		"Droger",
		"mdi:tumble-dryer"
	],
	dishwasher: [
		"Dishwasher",
		"Vaatwasser",
		"mdi:dishwasher"
	]
};
function $t(e, t, n, r, i = "/family-home") {
	let a = [];
	for (let e of Object.values(t)) e?.entity_id.startsWith("alarm_control_panel.") && (e.state === "triggered" ? a.push({
		key: e.entity_id,
		icon: "mdi:alarm-light",
		text: r("Alarm!", "Alarm!"),
		detail: Pt(t, e.entity_id),
		tone: "bad",
		entity: e.entity_id
	}) : e.state === "pending" ? a.push({
		key: e.entity_id,
		icon: "mdi:shield-alert",
		text: r("Switch off the alarm", "Schakel het alarm uit"),
		tone: "bad",
		entity: e.entity_id
	}) : e.state.startsWith("armed_") && a.push({
		key: e.entity_id,
		icon: "mdi:shield-lock",
		text: r("Alarm is on", "Alarm staat aan"),
		detail: {
			armed_away: r("Away", "Weg"),
			armed_home: r("Home", "Thuis"),
			armed_night: r("Night", "Nacht"),
			armed_vacation: r("Vacation", "Vakantie")
		}[e.state],
		tone: "info",
		entity: e.entity_id
	}));
	for (let o of e?.floors || []) {
		for (let e of o.items) {
			let o = Qt[e.kind];
			if (!o || !e.entity) continue;
			let s = Ut(t, n, e.entity), c = e.name || r(o[0], o[1]);
			s.stage === "run" ? a.push({
				key: e.id,
				icon: o[2],
				text: s.left === void 0 ? r(`${c} is running`, `${c} draait`) : r(`${c}: ${Zt(s.left)} to go`, `${c}: nog ${Zt(s.left)}`),
				detail: [s.program, s.phase].filter(Boolean).join(" · ") || void 0,
				tone: "run",
				path: i
			}) : s.stage === "pause" ? a.push({
				key: e.id,
				icon: o[2],
				text: r(`${c} paused`, `${c} gepauzeerd`),
				detail: s.program,
				tone: "warn",
				path: i
			}) : s.stage === "done" ? a.push({
				key: e.id,
				icon: o[2],
				text: r(`${c} is done`, `${c} is klaar`),
				detail: e.kind === "dishwasher" ? r("Can be emptied", "Kan uitgeruimd worden") : r("Take out the laundry", "Haal de was eruit"),
				tone: "done",
				path: i
			}) : s.stage === "error" && a.push({
				key: e.id,
				icon: o[2],
				text: r(`${c}: fault`, `${c}: storing`),
				tone: "bad",
				path: i
			});
		}
		for (let e of o.rooms) {
			let o = Jt(t, e.air);
			if (!o.worst) continue;
			let s = Yt(o.worst, r);
			a.push({
				key: e.id,
				icon: o.worst.kind === "humidity" ? "mdi:water-percent-alert" : "mdi:air-filter",
				text: `${Xt(e, n)}: ${s.name} ${s.value}`,
				detail: s.advice,
				tone: o.level === 2 ? "bad" : "warn",
				path: i
			});
		}
	}
	let o = {
		bad: 0,
		warn: 1,
		run: 2,
		done: 3,
		info: 4
	};
	return a.sort((e, t) => o[e.tone] - o[t.tone]);
}
var en = {
	"clear-night": [
		"Clear",
		"Helder",
		"mdi:weather-night"
	],
	cloudy: [
		"Cloudy",
		"Bewolkt",
		"mdi:weather-cloudy"
	],
	exceptional: [
		"Exceptional",
		"Uitzonderlijk",
		"mdi:alert-circle-outline"
	],
	fog: [
		"Fog",
		"Mist",
		"mdi:weather-fog"
	],
	hail: [
		"Hail",
		"Hagel",
		"mdi:weather-hail"
	],
	lightning: [
		"Thunder",
		"Onweer",
		"mdi:weather-lightning"
	],
	"lightning-rainy": [
		"Thunderstorm",
		"Onweersbui",
		"mdi:weather-lightning-rainy"
	],
	partlycloudy: [
		"Partly cloudy",
		"Half bewolkt",
		"mdi:weather-partly-cloudy"
	],
	pouring: [
		"Pouring",
		"Stortregen",
		"mdi:weather-pouring"
	],
	rainy: [
		"Rainy",
		"Regenachtig",
		"mdi:weather-rainy"
	],
	snowy: [
		"Snow",
		"Sneeuw",
		"mdi:weather-snowy"
	],
	"snowy-rainy": [
		"Sleet",
		"Natte sneeuw",
		"mdi:weather-snowy-rainy"
	],
	sunny: [
		"Sunny",
		"Zonnig",
		"mdi:weather-sunny"
	],
	windy: [
		"Windy",
		"Winderig",
		"mdi:weather-windy"
	],
	"windy-variant": [
		"Windy",
		"Winderig",
		"mdi:weather-windy-variant"
	]
}, tn = [
	"door",
	"window",
	"opening",
	"garage_door"
];
function nn(e, t, n, r = [], i = []) {
	let a = [], o = Object.values(e).filter((e) => !!e && !Nt.includes(e.state)), s = (e) => {
		let n = t?.entities?.[e];
		return !n?.hidden && !n?.entity_category;
	}, c = o.find((e) => e.entity_id.startsWith("weather.") && s(e.entity_id));
	if (c) {
		let [e, t, r] = en[c.state] || [
			c.state,
			c.state,
			"mdi:weather-partly-cloudy"
		], i = Number(c.attributes.temperature), o = c.attributes.humidity;
		a.push({
			key: "weather",
			icon: r,
			text: Number.isFinite(i) ? `${Math.round(i)}${String(c.attributes.temperature_unit || "°").replace("C", "").replace("F", "")}` : n(e, t),
			detail: [Number.isFinite(i) ? n(e, t) : "", o === void 0 ? "" : `${o}%`].filter(Boolean).join(" · "),
			tone: "info",
			entity: c.entity_id
		});
	}
	let l = o.filter((e) => e.entity_id.startsWith("binary_sensor.") && tn.includes(e.attributes.device_class) && s(e.entity_id)), u = l.filter((e) => e.state === "on");
	l.length && a.push({
		key: "openings",
		icon: u.length ? "mdi:door-open" : "mdi:door-closed-lock",
		text: u.length ? u.length === 1 ? n(`${Pt(e, u[0].entity_id)} is open`, `${Pt(e, u[0].entity_id)} staat open`) : n(`${u.length} open`, `${u.length} open`) : n("All doors closed", "Alle deuren gesloten"),
		detail: u.length > 1 ? u.slice(0, 3).map((t) => Pt(e, t.entity_id)).join(", ") : void 0,
		tone: u.length ? "warn" : "info",
		list: u.map((t) => ({
			entity: t.entity_id,
			name: Pt(e, t.entity_id)
		}))
	});
	let d = o.filter((e) => e.entity_id.startsWith("climate.") && s(e.entity_id)), f = (r.length ? r : d.map((e) => e.entity_id)).map((t) => {
		let n = e[t];
		return Number(t.startsWith("climate.") ? n?.attributes.current_temperature : n?.state);
	}).filter(Number.isFinite);
	if (f.length && a.push({
		key: "inside",
		icon: "mdi:home-thermometer-outline",
		text: n(`${(f.reduce((e, t) => e + t, 0) / f.length).toFixed(1)}° inside`, `${(f.reduce((e, t) => e + t, 0) / f.length).toFixed(1).replace(".", ",")}° binnen`),
		tone: "info"
	}), i.length) a.push({
		key: "air",
		icon: "mdi:air-filter",
		text: i[0].text,
		detail: i[0].detail,
		tone: i[0].tone,
		list: []
	});
	else {
		let t = d.filter((e) => e.state !== "off"), r = t.filter((e) => e.attributes.hvac_action === "cooling" || e.state === "cool").length, i = t.filter((e) => ["heating", "preheating"].includes(e.attributes.hvac_action) || e.state === "heat" && !e.attributes.hvac_action).length;
		d.length && a.push({
			key: "climate",
			icon: r ? "mdi:snowflake" : i ? "mdi:fire" : "mdi:thermostat",
			text: t.length ? n(`${t.length} on`, `${t.length} aan`) : n("Climate off", "Klimaat uit"),
			detail: [i ? n(`${i} heating`, `${i} verwarmt`) : "", r ? n(`${r} cooling`, `${r} koelt`) : ""].filter(Boolean).join(" · ") || void 0,
			tone: "info",
			list: t.map((t) => ({
				entity: t.entity_id,
				name: Pt(e, t.entity_id),
				value: t.attributes.current_temperature === void 0 ? t.state : `${t.attributes.current_temperature}°`
			}))
		});
	}
	return a;
}
//#endregion
//#region src/doorbell.ts
var rn = "family-doorbell", an = "family-doorbell-show", on = [
	30,
	60,
	120,
	300
];
function sn() {
	let e = null;
	try {
		e = JSON.parse(localStorage.getItem(rn) || "null");
	} catch {}
	return {
		on: e?.on !== !1,
		camera: typeof e?.camera == "string" ? e.camera : "",
		seconds: on.includes(e?.seconds) ? e.seconds : 60
	};
}
var cn = (e) => localStorage.setItem(rn, JSON.stringify({
	...sn(),
	...e
})), ln = () => window.dispatchEvent(new CustomEvent(an)), un = [
	"visitor",
	"doorbell",
	"ding"
];
function dn(e = {}, t = {}) {
	return Object.values(e).filter((e) => {
		if (!e) return !1;
		let [n, r] = e.entity_id.split(".");
		return n === "event" ? e.attributes.device_class === "doorbell" : n === "binary_sensor" && (un.includes(t.entities?.[e.entity_id]?.translation_key || "") || un.some((e) => r.endsWith(`_${e}`)));
	}).map((e) => e.entity_id);
}
function fn(e) {
	return e ? e.entity_id.startsWith("event.") ? Number.isNaN(Date.parse(e.state)) || e.attributes.event_type === "motion" ? "" : e.state : e.state === "on" ? e.last_changed || "on" : "" : "";
}
function pn(e, t = {}, n = {}) {
	let r = (e) => n.entities?.[e], i = (e) => r(e)?.area_id || n.devices?.[r(e)?.device_id || ""]?.area_id;
	return Object.values(t).filter((e) => !!e && e.entity_id.startsWith("camera.") && e.state !== "unavailable").map(({ entity_id: t, attributes: n }) => ({
		id: t,
		score: (e && r(e)?.device_id && r(e).device_id === r(t)?.device_id ? 4 : 0) + (/deurbel|door ?bell/i.test(`${t} ${n.friendly_name || ""}`) ? 3 : 0) + (e && i(e) && i(e) === i(t) ? 2 : 0)
	})).filter(({ score: e }) => e).sort((e, t) => t.score - e.score || e.id.localeCompare(t.id))[0]?.id;
}
var B = () => window.familyDoorbell ??= {
	seen: {},
	until: 0,
	at: 0
};
function mn(e, t, n, r = Date.now()) {
	let i;
	for (let a of e) {
		let e = fn(t[a]), o = !(a in n);
		(e ? n[a] === e : !o) || (n[a] = e, e && (!o || Math.abs(r - Date.parse(e)) < 3e4) && (i = a));
	}
	return i;
}
var hn = class {
	constructor() {
		this.ended = !1;
	}
	async start(e, t, n, r) {
		let i = await e.callWS({
			type: "camera/webrtc/get_client_config",
			entity_id: t
		});
		if (this.ended) return;
		let a = this.pc = new RTCPeerConnection(i.configuration), o = "", s = [], c = Promise.resolve(), l = (n) => void e.callWS({
			type: "camera/webrtc/candidate",
			entity_id: t,
			session_id: o,
			candidate: n.toJSON()
		}).catch(() => {});
		i.dataChannel && a.createDataChannel(i.dataChannel);
		for (let e of ["audio", "video"]) a.addTransceiver(e, { direction: "recvonly" });
		if (a.ontrack = (e) => n.addTrack(e.track), a.onicecandidate = ({ candidate: e }) => {
			e?.candidate && !i.getCandidatesUpfront && (o ? l(e) : s.push(e));
		}, a.onconnectionstatechange = () => {
			a.connectionState === "failed" && r();
		}, await a.setLocalDescription(await a.createOffer()), i.getCandidatesUpfront && await new Promise((e) => {
			let t = () => {
				a.iceGatheringState === "complete" && e();
			};
			a.onicegatheringstatechange = t, t(), setTimeout(e, 2e3);
		}), this.ended) return;
		let u = await e.connection.subscribeMessage((e) => {
			this.ended || (e.type === "session" ? (o = e.session_id, s.forEach(l), s = []) : e.type === "answer" ? c = a.setRemoteDescription({
				type: "answer",
				sdp: e.answer
			}).catch(r) : e.type === "candidate" ? c.then(() => a.addIceCandidate(e.candidate)).catch(() => {}) : e.type === "error" && r());
		}, {
			type: "camera/webrtc/offer",
			entity_id: t,
			offer: a.localDescription.sdp
		});
		this.ended ? u() : this.stop = u;
	}
	async received() {
		let e = {
			video: 0,
			audio: 0
		};
		return (await this.pc?.getStats())?.forEach((t) => {
			t.type === "inbound-rtp" && (t.kind === "video" ? e.video += (document.hidden ? void 0 : t.framesDecoded) ?? t.framesReceived ?? t.packetsReceived ?? 0 : e.audio += t.packetsReceived ?? 0);
		}), e;
	}
	end() {
		this.ended = !0, this.stop?.(), this.pc?.close();
	}
}, gn = class extends j {
	constructor(...e) {
		super(...e), this.language = "en", this.twelve = !1, this.open = !1, this.mode = "still", this.muted = !0, this.timer = 0, this.late = 0, this.still = "", this.pictures = "", this.test = () => {
			let e = this.hass?.states || {};
			this.ring(dn(e, this.hass)[0]);
		}, this.close = () => {
			B().until = 0, this.hide();
		}, this.tick = () => {
			if (Date.now() > B().until || localStorage.getItem("family-home-locked") === "1") return this.close();
			window.dispatchEvent(new Event("touchmove"));
		}, this.touch = () => {
			B().until = Math.max(B().until, Date.now() + sn().seconds * 1e3);
		}, this.playing = () => {
			this.live && (clearTimeout(this.late), this.mode = "live");
		};
	}
	static {
		this.properties = {
			hass: { attribute: !1 },
			language: {},
			twelve: { type: Boolean },
			open: { state: !0 },
			camera: { state: !0 },
			mode: { state: !0 },
			muted: { state: !0 }
		};
	}
	s(e, t) {
		return this.language.startsWith("nl") ? t : e;
	}
	connectedCallback() {
		super.connectedCallback(), window.addEventListener(an, this.test), this.requestUpdate("hass");
	}
	disconnectedCallback() {
		window.removeEventListener(an, this.test), this.hide(), super.disconnectedCallback();
	}
	willUpdate(e) {
		if (!e.has("hass") || !this.hass?.states || !this.isConnected) return;
		let t = mn(dn(this.hass.states, this.hass), this.hass.states, B().seen);
		sn().on && localStorage.getItem("family-home-locked") !== "1" && (t ? this.ring(t) : !this.open && B().until > Date.now() && this.show());
	}
	ring(e) {
		Object.assign(B(), {
			bell: e,
			at: Date.now(),
			until: Date.now() + sn().seconds * 1e3
		}), this.show();
	}
	show() {
		let e = window.fully;
		try {
			e?.turnScreenOn?.(), e?.stopScreensaver?.();
		} catch {}
		if (this.open) return;
		let t = this.hass?.states || {}, n = sn().camera;
		this.camera = n && t[n] ? n : pn(B().bell, t, this.hass), this.mode = "still", this.pictures = "", this.muted = !0, this.open = !0;
		let r = this.camera && t[this.camera]?.attributes.entity_picture;
		this.still = r ? `${r}${r.includes("?") ? "&" : "?"}time=${Date.now()}` : "", this.timer = window.setInterval(this.tick, 1e3), this.tick(), this.tell(), this.camera && this.watch(this.camera);
	}
	watch(e) {
		let t = () => {
			this.live === n && (this.end(), this.open && (this.mode = "pictures"));
		}, n = this.live = new hn();
		this.stream = new MediaStream(), this.late = window.setTimeout(t, 8e3), n.start(this.hass, e, this.stream, t).catch(t);
	}
	end() {
		clearTimeout(this.late), this.live?.end(), this.live = void 0, this.stream = void 0;
	}
	hide() {
		this.open && (clearInterval(this.timer), this.end(), this.open = !1, this.tell());
	}
	tell() {
		this.dispatchEvent(new CustomEvent("doorbell", { detail: this.open }));
	}
	updated() {
		let e = this.renderRoot.querySelector("dialog"), t = this.renderRoot.querySelector("video");
		e && !e.open && e.showModal(), t && (t.muted = this.muted, this.stream && t.srcObject !== this.stream && (t.srcObject = this.stream, t.play().catch(() => {})));
	}
	render() {
		if (!this.open) return O;
		let e = this.camera ? this.hass?.states?.[this.camera] : void 0, t = this.s("Somebody is at the door", "Er wordt aangebeld"), n = new Date(B().at).toLocaleTimeString(this.language, {
			hour: this.twelve ? "numeric" : "2-digit",
			minute: "2-digit",
			...this.twelve ? { hour12: !0 } : { hourCycle: "h23" }
		});
		return E`<dialog aria-label=${t} @cancel=${(e) => {
			e.preventDefault(), this.close();
		}} @pointerdown=${this.touch}>
      ${this.camera ? this.mode === "pictures" ? E`<img class="picture" src=${this.pictures ||= `/api/camera_proxy_stream/${this.camera}?token=${e?.attributes.access_token}`} alt="">` : E`${this.still && this.mode === "still" ? E`<img class="picture" src=${this.still} alt="" @error=${(e) => e.target.remove()}>` : O}<video class=${this.mode} autoplay playsinline muted @playing=${this.playing}></video>` : E`<p class="none"><ha-icon icon="mdi:doorbell"></ha-icon>${this.s("No camera was found for the doorbell. Choose one in Settings.", "Er is geen camera bij de deurbel gevonden. Kies er een bij Instellingen.")}</p>`}
      <header role="alert"><ha-icon icon="mdi:bell-ring"></ha-icon><b>${t}</b><span>${n}</span>${this.camera && this.mode === "still" ? E`<i role="status" aria-label=${this.s("Loading", "Laden")}></i>` : O}</header>
      <footer>${this.mode === "live" && this.stream?.getAudioTracks().length ? E`<button type="button" aria-pressed=${!this.muted} @click=${() => this.muted = !this.muted}><ha-icon icon=${this.muted ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>${this.muted ? this.s("Sound on", "Geluid aan") : this.s("Sound off", "Geluid uit")}</button>` : O}
        <button type="button" class="close" @click=${this.close}><ha-icon icon="mdi:close"></ha-icon>${this.s("Close", "Sluiten")}</button></footer></dialog>`;
	}
	static {
		this.styles = o`
    dialog { position:fixed; inset:auto 0 0 0; box-sizing:border-box; width:calc(100vw / var(--babycam-zoom,1)); height:var(--full,100vh); height:var(--full,100dvh); max-width:none; max-height:none; margin:0; padding:0; border:0; overflow:hidden; background:#000; color:#fff; font:18px/1.4 Inter,"Segoe UI",system-ui,sans-serif; } dialog:focus { outline:0; }
    video,.picture { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; } video.still { opacity:0; }
    header,footer { position:absolute; left:0; right:0; display:flex; align-items:center; gap:12px; padding:18px max(20px,env(safe-area-inset-right)) 18px max(20px,env(safe-area-inset-left)); text-shadow:0 1px 4px #000; }
    header { top:0; padding-top:max(18px,env(safe-area-inset-top)); padding-bottom:44px; background:linear-gradient(#000b,transparent); pointer-events:none; } header b { font-size:clamp(20px,3.4vw,30px); } header span { font-variant-numeric:tabular-nums; opacity:.85; }
    footer { bottom:0; justify-content:center; flex-wrap:wrap; padding-top:44px; padding-bottom:max(20px,env(safe-area-inset-bottom)); background:linear-gradient(transparent,#000b); }
    ha-icon { --mdc-icon-size:28px; display:inline-grid; place-items:center; } header ha-icon { color:#f6c453; }
    button { display:inline-flex; align-items:center; gap:10px; min-height:60px; padding:0 26px; border:1px solid #fff5; border-radius:18px; background:#1d1f24d9; color:#fff; font:inherit; font-weight:600; cursor:pointer; touch-action:manipulation; } button.close { background:#fff; color:#111; } button:focus-visible { outline:3px solid #f6c453; outline-offset:3px; }
    .none { position:absolute; inset:0; display:grid; place-content:center; justify-items:center; gap:16px; margin:0; padding:30px; text-align:center; } .none ha-icon { --mdc-icon-size:72px; }
    i { width:20px; height:20px; border:3px solid #fff5; border-top-color:#fff; border-radius:50%; animation:turn 1s linear infinite; } @keyframes turn { to { transform:rotate(1turn); } } @media(prefers-reduced-motion:reduce) { i { animation-duration:3s; } }
  `;
	}
};
function _n(e) {
	customElements.get(e) || customElements.define(e, class extends gn {});
}
//#endregion
//#region src/kiosk.ts
var vn = "family-organizer-kiosk", yn = "family-kiosk-changed", bn = 6e4, xn = ["/family-home", "/family-organizer"], Sn = [
	"pointerdown",
	"pointermove",
	"keydown",
	"wheel",
	"touchmove"
], Cn = () => !!window.familyBabycam?.open, V = () => window.familyKiosk ??= {
	free: !1,
	hid: !1,
	used: 0,
	begun: !1
}, wn = () => localStorage.getItem(vn) === "on";
function Tn(e) {
	localStorage.setItem(vn, e ? "on" : "off"), V().free = !1, window.dispatchEvent(new CustomEvent(yn));
}
var En = (e) => xn.some((t) => e === t || e.startsWith(`${t}/`)), Dn = (e) => !!e && "kioskMode" in e, On = class {
	constructor(e, t) {
		this.timer = 0, this.alive = !1, this.use = () => {
			V().used = Date.now();
		}, this.changed = () => this.apply(), this.stored = (e) => {
			(!e.key || e.key === vn) && (V().free = !1, this.apply());
		}, this.page = e, this.hass = t;
	}
	get open() {
		return wn() && V().free;
	}
	connect() {
		if (this.alive) return;
		this.alive = !0;
		let e = V();
		if (!e.begun) {
			e.begun = !0;
			let t = performance.getEntriesByType("navigation")[0]?.name;
			e.free = !(t && En(new URL(t).pathname)) && performance.now() > 15e3;
		}
		e.used = Date.now();
		for (let e of Sn) window.addEventListener(e, this.use, {
			passive: !0,
			capture: !0
		});
		window.addEventListener(yn, this.changed), window.addEventListener("storage", this.stored), this.apply();
	}
	disconnect() {
		if (this.alive) {
			this.alive = !1, clearTimeout(this.timer);
			for (let e of Sn) window.removeEventListener(e, this.use, { capture: !0 });
			window.removeEventListener(yn, this.changed), window.removeEventListener("storage", this.stored), setTimeout(() => {
				En(location.pathname) || (wn() && (V().free = !0), V().hid && this.hide(!1));
			});
		}
	}
	apply() {
		if (clearTimeout(this.timer), !this.alive || !Dn(this.hass())) return;
		let e = V(), t = Cn() || wn() && !e.free;
		(t !== e.hid || t && !this.hass().kioskMode) && this.hide(t), this.open && this.wait(), this.page.requestUpdate();
	}
	press() {
		if (Cn()) {
			window.dispatchEvent(new CustomEvent("family-babycam-refuse"));
			return;
		}
		let e = V();
		if (!wn() || !Dn(this.hass())) return this.menu();
		let t = this.over;
		e.free = t || !e.free, e.used = Date.now(), this.apply(), t && this.menu(!0);
	}
	get over() {
		let e = this.hass();
		return matchMedia("(max-width: 870px)").matches || e?.dockedSidebar === "always_hidden" || !!e?.auth?.external?.config?.hasSidebar;
	}
	menu(e) {
		this.page.dispatchEvent(new CustomEvent("hass-toggle-menu", {
			bubbles: !0,
			composed: !0,
			detail: e === void 0 ? {} : { open: e }
		}));
	}
	hide(e) {
		V().hid = e, window.dispatchEvent(new CustomEvent("hass-kiosk-mode", { detail: { enable: e } }));
	}
	wait() {
		let e = V().used + bn - Date.now();
		this.timer = window.setTimeout(() => {
			if (V().used + bn > Date.now()) return this.wait();
			V().free = !1, this.over && this.menu(!1), this.apply();
		}, Math.max(e, 0));
	}
}, kn = (e) => e?.on && e.camera ? e.camera : void 0, An = 2e4, jn = 4e3, Mn = 1e4, Nn = 1e4, Pn = class {
	constructor(e) {
		this.count = 0, this.spared = !1, this.ever = !1, this.good = this.looked = e;
	}
	fresh() {
		this.count = 0;
	}
	wait(e) {
		this.good = Math.max(this.good, e);
	}
	look(e, t) {
		return t - this.looked > Nn && !this.spared && (this.spared = !0, this.good = Math.max(this.good, t - An / 2)), this.looked = t, e > this.count && (this.count = e, this.good = t, this.ever = !0, this.spared = !1), Math.max(0, t - this.good);
	}
}, Fn = () => window.familyBabycam ??= { open: !1 }, In = "family-babycam", Ln = "family-babycam-changed", Rn = "family-babycam-refuse", zn = () => Fn().open;
function Bn(e) {
	return window.addEventListener(Ln, e), () => window.removeEventListener(Ln, e);
}
var Vn = (e) => {
	try {
		e ? sessionStorage.setItem(In, JSON.stringify(e)) : sessionStorage.removeItem(In);
	} catch {}
};
function Hn(e, t, n) {
	if (Fn().open) return;
	let r = document.createElement(e);
	r.hass = t, r.camera = n.camera, r.language = n.language, Object.assign(Fn(), {
		open: !0,
		element: r
	}), Vn(n), document.body.append(r), Wn();
}
function Un(e, t) {
	if (Fn().open) return;
	let n = null;
	try {
		n = JSON.parse(sessionStorage.getItem(In) || "null");
	} catch {}
	n?.camera && Hn(e, t, n);
}
function Wn() {
	window.dispatchEvent(new CustomEvent(Ln)), window.dispatchEvent(new CustomEvent("family-kiosk-changed"));
}
var Gn = class {
	constructor() {
		try {
			this.audio = new AudioContext();
		} catch {}
	}
	get works() {
		return this.audio?.state === "running";
	}
	async wake() {
		try {
			await this.audio?.resume();
		} catch {}
		return this.works;
	}
	tone(e, t, n, r, i, a) {
		let o = this.audio, s = o.currentTime + n, c = o.createOscillator(), l = o.createGain();
		c.type = e, c.frequency.value = t, l.gain.setValueAtTime(0, s), l.gain.linearRampToValueAtTime(i, s + .01), a ? l.gain.exponentialRampToValueAtTime(.001, s + r) : (l.gain.setValueAtTime(i, s + r - .01), l.gain.linearRampToValueAtTime(0, s + r)), c.connect(l).connect(o.destination), c.start(s), c.stop(s + r);
	}
	chime() {
		this.works && (this.tone("sine", 659, .05, .7, .5, !0), this.tone("sine", 523, .45, 1, .5, !0));
	}
	beep() {
		if (this.works) for (let e of [
			0,
			.22,
			.44
		]) this.tone("square", 1150, e, .14, .35, !1);
	}
	end() {
		this.audio?.close().catch(() => {});
	}
}, Kn = () => window.fully, qn = class extends j {
	constructor(...e) {
		super(...e), this.camera = "", this.language = "en", this.quiet = 0, this.running = !1, this.note = "", this.small = !1, this.sound = new Gn(), this.pictures = new Pn(Date.now()), this.voice = new Pn(Date.now()), this.counts = {
			video: 0,
			audio: 0
		}, this.played = -1, this.since = 0, this.timer = 0, this.noted = 0, this.poked = 0, this.ticked = 0, this.chimed = !1, this.path = "", this.stop = () => {
			Vn(), Object.assign(Fn(), {
				open: !1,
				element: void 0
			}), this.remove(), Wn();
		}, this.still = 0, this.awake = () => {
			document.visibilityState === "visible" && navigator.wakeLock?.request("screen").then((e) => {
				this.isConnected ? this.lock = e : e.release();
			}, () => {});
		}, this.size = () => {
			let e = document.documentElement.style, t = innerWidth >= 900;
			e.setProperty("--babycam", "min(60vh, 56.25vw + 52px)"), e.setProperty("--babycam-zoom", t ? "0.8" : "1");
		}, this.tapped = (e) => {
			(!this.sound.works || this.video?.muted) && this.unmute();
			let t = this.renderRoot.querySelector(".stop")?.getBoundingClientRect();
			this.small || !t || e.composedPath().includes(this) || e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom && (e.preventDefault(), e.stopImmediatePropagation(), this.stop());
		}, this.back = () => {
			En(location.pathname) ? this.keepPath() : this.path && (this.say(this.stopFirst, 5e3), this.go(this.path));
		}, this.refuse = (e) => {
			e.type !== Rn && e.stopImmediatePropagation(), this.say(this.stopFirst, 5e3);
		}, this.keys = (e) => {
			e.composedPath()[0]?.matches?.("input,textarea,select,[contenteditable]") || e.key.length === 1 && e.key !== " " && e.stopImmediatePropagation();
		};
	}
	static {
		this.properties = {
			language: {},
			quiet: { state: !0 },
			trouble: { state: !0 },
			running: { state: !0 },
			note: { state: !0 },
			small: {
				type: Boolean,
				reflect: !0
			}
		};
	}
	s(e, t) {
		return this.language.startsWith("nl") ? t : e;
	}
	get video() {
		return this.renderRoot.querySelector("video");
	}
	connectedCallback() {
		super.connectedCallback(), this.setAttribute("popover", "manual"), this.keepPath();
		for (let e of ["pushState", "replaceState"]) {
			let t = History.prototype[e];
			history[e] = (e, n, r) => {
				r && !En(new URL(r, location.href).pathname) ? this.say(this.stopFirst, 5e3) : (t.call(history, e, n, r), this.keepPath());
			};
		}
		window.addEventListener("popstate", this.back);
		for (let e of [
			"hass-more-info",
			"show-dialog",
			"hass-toggle-menu"
		]) window.addEventListener(e, this.refuse, !0);
		window.addEventListener(Rn, this.refuse), window.addEventListener("keydown", this.keys, !0), window.addEventListener("click", this.tapped, !0), window.addEventListener("resize", this.size), document.addEventListener("visibilitychange", this.awake), window.familyBabycamAwake = () => {
			Fn().open && (Kn()?.stopScreensaver?.(), Kn()?.turnScreenOn?.());
		};
		try {
			Kn()?.stopScreensaver?.();
			for (let e of ["onScreensaverStart", "screenOff"]) Kn()?.bind?.(e, "window.familyHomeAwake&&window.familyHomeAwake();window.familyBabycamAwake&&window.familyBabycamAwake()");
		} catch {}
		this.size(), this.raise(), this.awake(), this.timer = window.setInterval(() => this.tick(), 1e3);
	}
	disconnectedCallback() {
		clearInterval(this.timer), this.live?.end(), this.sound.end(), this.lock?.release().catch(() => {}), this.lock = void 0;
		for (let e of ["pushState", "replaceState"]) delete history[e];
		window.removeEventListener("popstate", this.back);
		for (let e of [
			"hass-more-info",
			"show-dialog",
			"hass-toggle-menu"
		]) window.removeEventListener(e, this.refuse, !0);
		window.removeEventListener(Rn, this.refuse), window.removeEventListener("keydown", this.keys, !0), window.removeEventListener("click", this.tapped, !0), window.removeEventListener("resize", this.size), document.removeEventListener("visibilitychange", this.awake), document.documentElement.style.removeProperty("--babycam"), document.documentElement.style.removeProperty("--babycam-zoom"), super.disconnectedCallback();
	}
	firstUpdated() {
		this.unmute(), this.connect();
	}
	connect() {
		this.live?.end();
		let e = this.live = new hn(), t = this.stream = new MediaStream();
		this.since = Date.now(), this.counts = {
			video: 0,
			audio: 0
		}, this.pictures.fresh(), this.voice.fresh();
		let n = () => {
			this.live === e && (this.since = Math.min(this.since, Date.now() - Mn + 3e3));
		}, r = this.video;
		r && (r.srcObject = t, this.play()), this.hass ? e.start(this.hass, this.camera, t, n).catch(n) : n();
	}
	play() {
		let e = this.video;
		e && (e.volume = 1, e.play().catch((t) => {
			t?.name === "NotAllowedError" && !e.muted && (e.muted = !0, e.play().catch(() => {}));
		}));
	}
	async unmute() {
		let e = this.video;
		e && (e.muted = !1, this.play()), await this.sound.wake() && !this.chimed && this.isConnected && (this.chimed = !0, this.sound.chime()), this.judge(Date.now());
	}
	tick() {
		let e = Date.now(), t = this.ticked && e - this.ticked > 2e4 ? e - this.ticked : 0;
		this.ticked = e;
		let n = document.querySelector("home-assistant")?.hass;
		n && (this.hass = n), t && this.say(this.s(`This device slept for ${Math.round(t / 6e4) || 1} min. The baby cam did not watch then.`, `Dit apparaat heeft ${Math.round(t / 6e4) || 1} min geslapen. De babycam lette toen niet op.`), 3e4), this.note && e > this.noted && (this.note = ""), this.keepPath();
		let r = this.live;
		r?.received().then((e) => {
			r === this.live && (this.counts = e);
		}, () => {}), this.video?.paused && this.play(), this.judge(e, !0), ["stream", "lost"].includes(this.trouble || "") && this.sound.beep(), this.quiet > jn && e - this.since > Mn && this.connect(), e - this.poked > 1e4 && (this.poked = e, window.dispatchEvent(new Event("touchmove")));
		try {
			Kn()?.getScreenOn?.() === !1 && Kn()?.turnScreenOn?.();
		} catch {}
		this.keepOnTop(), this.requestUpdate();
	}
	judge(e, t = !1) {
		let n = this.video, r = !!n && !n.paused && n.currentTime !== this.played;
		t && (n && (this.played = n.currentTime), this.quiet = this.pictures.look(r ? this.counts.video : 0, e), this.running = this.pictures.ever && this.quiet < jn, this.running || this.voice.wait(e), this.still = this.voice.look(this.counts.audio, e)), this.trouble = this.quiet > 2e4 ? "stream" : !this.sound.works || n?.muted ? "mute" : this.still > 2e4 && this.running ? this.voice.ever ? "lost" : "silent" : void 0;
	}
	raise() {
		let e = this;
		try {
			this.matches(":popover-open") && e.hidePopover?.(), e.showPopover?.();
		} catch {}
	}
	keepOnTop() {
		let e = localStorage.getItem("family-home-locked") === "1", t = this.trouble === "stream" || this.trouble === "lost";
		if (this.small = e && t, e && !t) return;
		let n = this.getBoundingClientRect();
		(e || document.elementFromPoint(n.left + n.width / 2, n.top + n.height / 2) !== this) && this.raise();
	}
	keepPath() {
		En(location.pathname) && (this.path = location.pathname + location.search + location.hash);
	}
	get stopFirst() {
		return this.s("Stop the baby cam first to open Home Assistant.", "Stop eerst de babycam om Home Assistant te openen.");
	}
	say(e, t) {
		this.note = e, this.noted = Date.now() + t;
	}
	go(e) {
		location.pathname.startsWith(e) || (history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } })));
	}
	warning() {
		let e = Math.round(this.quiet / 1e3), t = e < 120 ? this.s(`${e} seconds`, `${e} seconden`) : this.s(`${Math.floor(e / 60)} minutes`, `${Math.floor(e / 60)} minuten`), n = this.sound.works ? "" : this.s(" Tap the screen for the sound of the alarm.", " Tik op het scherm voor het alarmgeluid."), [r, i, a] = {
			stream: [
				"mdi:video-off",
				this.s("The baby cam does not work", "De babycam werkt niet"),
				this.s(`The stream is not running: no picture for ${t}. It keeps trying to connect.${n}`, `De stream loopt niet: al ${t} geen beeld. Er wordt steeds opnieuw verbinding gemaakt.${n}`)
			],
			lost: [
				"mdi:volume-off",
				this.s("The sound stopped", "Het geluid is weggevallen"),
				this.s("There is a picture, but you cannot hear your baby.", "Er is beeld, maar je hoort je baby niet.")
			],
			silent: [
				"mdi:volume-off",
				this.s("This camera gives no sound", "Deze camera geeft geen geluid"),
				this.s("There is a picture, but you cannot hear your baby. Check whether sound is switched on in the camera.", "Er is beeld, maar je hoort je baby niet. Controleer of het geluid in de camera aan staat.")
			],
			mute: [
				"mdi:volume-off",
				this.s("The sound is off", "Het geluid staat uit"),
				this.s("Tap the screen to switch it on. This device does not allow sound, or the alarm, before that.", "Tik op het scherm om het aan te zetten. Tot dan staat dit apparaat geen geluid en geen alarm toe.")
			]
		}[this.trouble];
		return E`<div class="warning" role="alert"><ha-icon icon=${r}></ha-icon><div><b>${i}</b><span>${a}</span></div></div>`;
	}
	render() {
		let e = this.hass?.states?.[this.camera], t = this.hass?.entities?.[this.camera], n = this.hass?.areas?.[t?.area_id || this.hass?.devices?.[t?.device_id || ""]?.area_id || ""]?.name, r = this.hass?.locale?.time_format === "12", i = [[
			"/family-home",
			"mdi:home-city",
			this.s("House", "Huis")
		], [
			"/family-organizer",
			"mdi:account-group",
			this.s("Family", "Gezin")
		]].filter(([e]) => this.hass?.panels?.[e.slice(1)]), a = !this.running && this.trouble !== "stream";
		return E`<div class="view"><video class=${this.running ? "" : "old"} autoplay playsinline></video>
        <header><i class=${this.running ? "on" : ""}></i><b>BABYcam</b><span>${n || e?.attributes.friendly_name || ""}</span><time>${(/* @__PURE__ */ new Date()).toLocaleTimeString(this.language, {
			hour: r ? "numeric" : "2-digit",
			minute: "2-digit",
			...r ? { hour12: !0 } : { hourCycle: "h23" }
		})}</time></header>
        <button type="button" class="stop" @click=${this.stop}><ha-icon icon="mdi:stop"></ha-icon>Stop</button>
        ${this.trouble ? this.warning() : a ? E`<p class="wait" role="status"><i class="turn"></i>${this.pictures.ever ? this.s("No picture, connecting again…", "Geen beeld, opnieuw verbinden…") : this.s("Connecting…", "Verbinden…")}</p>` : O}
        ${this.note ? E`<p class="note" role="status">${this.note}</p>` : O}</div>
      ${i.length ? E`<nav aria-label=${this.s("Programs", "Programma’s")}>${i.map(([e, t, n]) => {
			let r = location.pathname.startsWith(e);
			return E`<button type="button" class=${r ? "active" : ""} aria-current=${r ? "page" : O} @click=${() => this.go(e)}><ha-icon icon=${t}></ha-icon>${n}</button>`;
		})}</nav>` : O}`;
	}
	static {
		this.styles = o`
    :host { position:fixed; inset:0 0 auto 0; z-index:2147483000; display:flex; flex-direction:column; box-sizing:border-box; width:100vw; max-width:none; height:var(--babycam); max-height:none; margin:0; padding:0; border:0; overflow:hidden; background:#000; color:#fff; font:16px/1.4 Inter,"Segoe UI",system-ui,sans-serif; }
    .view { position:relative; flex:1; min-height:0; } video { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; } video.old { opacity:.25; filter:grayscale(1); }
    header { position:absolute; top:0; left:0; right:0; display:flex; align-items:center; gap:10px; min-height:60px; padding:max(8px,env(safe-area-inset-top)) 130px 20px max(16px,env(safe-area-inset-left)); background:linear-gradient(#000a,transparent); text-shadow:0 1px 4px #000; pointer-events:none; } header b { font-size:18px; } header span { min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } header time { font-variant-numeric:tabular-nums; opacity:.85; }
    header i { flex:none; width:11px; height:11px; border-radius:50%; background:#e5484d; } header i.on { background:#3ddc84; }
    ha-icon { --mdc-icon-size:24px; display:inline-grid; place-items:center; flex:none; }
    button { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:44px; padding:0 18px; border:0; border-radius:14px; background:transparent; color:#fff; font:inherit; font-weight:700; cursor:pointer; touch-action:manipulation; } button:focus-visible { outline:3px solid #ffe600; outline-offset:-3px; }
    .stop { position:absolute; z-index:3; top:max(10px,env(safe-area-inset-top)); right:max(10px,env(safe-area-inset-right)); min-height:52px; background:#d3121a; box-shadow:0 2px 12px #000a; }
    .warning { position:absolute; z-index:2; left:50%; top:50%; transform:translate(-50%,-50%); display:flex; align-items:center; gap:16px; box-sizing:border-box; width:min(620px,calc(100% - 24px)); padding:16px 20px; border:3px solid #fff; border-radius:18px; background:#d3121a; box-shadow:0 10px 50px #000; } .warning ha-icon { --mdc-icon-size:44px; } .warning b { display:block; font-size:clamp(19px,3vw,26px); line-height:1.2; } .warning span { display:block; margin-top:4px; }
    .wait,.note { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); display:flex; align-items:center; gap:10px; box-sizing:border-box; width:max-content; max-width:calc(100% - 24px); margin:0; padding:9px 16px; border-radius:14px; background:#000c; } .note { z-index:3; background:#ffe600; color:#111; font-weight:600; }
    .turn { width:16px; height:16px; border:3px solid #fff5; border-top-color:#fff; border-radius:50%; animation:turn 1s linear infinite; } @keyframes turn { to { transform:rotate(1turn); } }
    nav { flex:none; display:flex; justify-content:center; gap:8px; height:52px; box-sizing:border-box; padding:4px 10px; background:#15171b; } nav button { min-width:120px; color:#c9ced8; } nav button.active { background:#31353e; color:#fff; }
    :host([small]) { height:auto; background:transparent; padding:10px; } :host([small]) .view { min-height:130px; } :host([small]) :is(video,header,.stop,.note,nav) { display:none; }
    @media(max-height:480px) { :host(:not([small])) { height:100vh; height:100dvh; } nav { height:46px; } nav button { min-height:38px; } }
    @media(max-width:480px) { :host(:not([small])) .warning { top:auto; bottom:8px; transform:translateX(-50%); } .warning { gap:12px; padding:10px 14px; } .warning ha-icon { --mdc-icon-size:32px; } .warning span { font-size:14px; } }
  `;
	}
};
function Jn(e) {
	customElements.get(e) || customElements.define(e, class extends qn {});
}
var Yn = o`
  :host([babycam]) { --full:calc((100vh - var(--babycam)) / var(--babycam-zoom)); display:block; zoom:var(--babycam-zoom); box-sizing:border-box; height:var(--full); min-height:0; margin-top:calc(var(--babycam) / var(--babycam-zoom)); overflow:auto; }
  @supports(height:1dvh) { :host([babycam]) { --full:calc((100dvh - var(--babycam)) / var(--babycam-zoom)); } }
  :host([babycam]) .top-bar { display:none; }
  :host([babycam]) dialog { max-height:calc(var(--full) - 12px); margin-top:auto; margin-bottom:6px; }
`;
//#endregion
//#region \0@oxc-project+runtime@0.152.0/helpers/esm/decorate.js
function H(e, t, n, r) {
	var i = arguments.length, a = i < 3 ? t : r === null ? r = Object.getOwnPropertyDescriptor(t, n) : r, o;
	if (typeof Reflect == "object" && typeof Reflect.decorate == "function") a = Reflect.decorate(e, t, n, r);
	else for (var s = e.length - 1; s >= 0; s--) (o = e[s]) && (a = (i < 3 ? o(a) : i > 3 ? o(t, n, a) : o(t, n)) || a);
	return i > 3 && a && Object.defineProperty(t, n, a), a;
}
//#endregion
//#region src/recipe-units.ts
var Xn = [
	{
		aliases: [
			"g",
			"gr",
			"gram",
			"grams",
			"gramme",
			"grammes"
		],
		system: "metric",
		dimension: "mass",
		factor: 1
	},
	{
		aliases: [
			"kg",
			"kilogram",
			"kilograms",
			"kilogramme",
			"kilogrammes",
			"kilo"
		],
		system: "metric",
		dimension: "mass",
		factor: 1e3
	},
	{
		aliases: [
			"mg",
			"milligram",
			"milligrams"
		],
		system: "metric",
		dimension: "mass",
		factor: .001
	},
	{
		aliases: [
			"ml",
			"milliliter",
			"milliliters",
			"millilitre",
			"millilitres"
		],
		system: "metric",
		dimension: "volume",
		factor: 1
	},
	{
		aliases: [
			"l",
			"liter",
			"liters",
			"litre",
			"litres"
		],
		system: "metric",
		dimension: "volume",
		factor: 1e3
	},
	{
		aliases: [
			"cl",
			"centiliter",
			"centiliters",
			"centilitre",
			"centilitres"
		],
		system: "metric",
		dimension: "volume",
		factor: 10
	},
	{
		aliases: [
			"dl",
			"deciliter",
			"deciliters",
			"decilitre",
			"decilitres"
		],
		system: "metric",
		dimension: "volume",
		factor: 100
	},
	{
		aliases: [
			"oz",
			"ounce",
			"ounces"
		],
		system: "imperial",
		dimension: "mass",
		factor: 28.349523125
	},
	{
		aliases: [
			"lb",
			"lbs",
			"pound",
			"pounds"
		],
		system: "imperial",
		dimension: "mass",
		factor: 453.59237
	},
	{
		aliases: [
			"fl oz",
			"fl. oz",
			"fluid ounce",
			"fluid ounces"
		],
		system: "imperial",
		dimension: "volume",
		factor: 29.5735295625
	},
	{
		aliases: ["cup", "cups"],
		system: "imperial",
		dimension: "volume",
		factor: 236.5882365
	},
	{
		aliases: [
			"tbsp",
			"tablespoon",
			"tablespoons",
			"eetlepel",
			"eetlepels",
			"el"
		],
		system: "imperial",
		dimension: "volume",
		factor: 14.78676478125
	},
	{
		aliases: [
			"tsp",
			"teaspoon",
			"teaspoons",
			"theelepel",
			"theelepels",
			"tl"
		],
		system: "imperial",
		dimension: "volume",
		factor: 4.92892159375
	},
	{
		aliases: [
			"pint",
			"pints",
			"pt"
		],
		system: "imperial",
		dimension: "volume",
		factor: 473.176473
	},
	{
		aliases: [
			"quart",
			"quarts",
			"qt"
		],
		system: "imperial",
		dimension: "volume",
		factor: 946.352946
	},
	{
		aliases: [
			"gallon",
			"gallons",
			"gal"
		],
		system: "imperial",
		dimension: "volume",
		factor: 3785.411784
	}
], Zn = (e) => Xn.find((t) => t.aliases.includes(e.toLowerCase().replace(/\.$/, "")));
function Qn(e, t) {
	let n = Zn(String(e.unit || "").trim());
	if (!n || n.system === t || !Number.isFinite(Number(e.amount))) return { ...e };
	let r = t === "imperial" ? n.dimension === "mass" ? {
		name: "oz",
		factor: 28.349523125
	} : {
		name: "fl oz",
		factor: 29.5735295625
	} : n.dimension === "mass" ? {
		name: "g",
		factor: 1
	} : {
		name: "ml",
		factor: 1
	};
	return {
		...e,
		amount: Number(e.amount) * n.factor / r.factor,
		unit: r.name
	};
}
var $n = {
	"¼": .25,
	"½": .5,
	"¾": .75,
	"⅓": 1 / 3,
	"⅔": 2 / 3,
	"⅛": .125,
	"⅜": .375,
	"⅝": .625,
	"⅞": .875
}, er = /^(\d+(?:[.,]\d+)?(?:\s+\d+\/\d+|\/\d+|\s*[¼½¾⅓⅔⅛⅜⅝⅞])?|[¼½¾⅓⅔⅛⅜⅝⅞])(?=\s|[a-zA-Z]|$)\s*/;
function tr(e) {
	let t = e.match(/^(\d+)\s+(\d+)\/(\d+)$/);
	if (t && Number(t[3])) return Number(t[1]) + Number(t[2]) / Number(t[3]);
	let n = e.match(/^(\d+)\/(\d+)$/);
	if (n && Number(n[2])) return Number(n[1]) / Number(n[2]);
	let r = e.match(/^(\d+)?\s*([¼½¾⅓⅔⅛⅜⅝⅞])$/);
	return r ? Number(r[1] || 0) + $n[r[2]] : Number(e.replace(",", "."));
}
function nr(e, t) {
	let n = [
		...Xn.flatMap((e) => e.aliases),
		"x",
		"st",
		"stuk",
		"stuks",
		"piece",
		"pieces",
		"can",
		"cans",
		"blik",
		"blikken",
		"clove",
		"cloves",
		"teen",
		"tenen",
		"teentje",
		"teentjes",
		"slice",
		"slices",
		"plak",
		"plakken",
		"pinch",
		"pinches",
		"snuf",
		"snufje",
		"snufjes",
		"bunch",
		"bunches",
		"bos",
		"bosje",
		"bosjes",
		"package",
		"packages",
		"pack",
		"packs",
		"pak",
		"pakken"
	].sort((e, t) => t.length - e.length);
	return e.map((e) => {
		let r = e.trim(), i = r.match(er);
		if (!i) return {
			amount: 1,
			unit: "",
			name: r
		};
		let a = tr(i[1]), o = r.slice(i[0].length).trim();
		if (!Number.isFinite(a) || !o || /^(?:[\/\-–—]|to\b|tot\b)\s*\d/i.test(o)) return {
			amount: 1,
			unit: "",
			name: r
		};
		let s = o.toLowerCase(), c = n.find((e) => s.startsWith(e) && (s.length === e.length || /^[\s.]/.test(s.slice(e.length)))), l = c ? o.slice(0, c.length) : "", u = c ? o.slice(c.length).replace(/^\.?\s*/, "") : o;
		return u ? Qn({
			amount: a,
			unit: l,
			name: u
		}, t) : {
			amount: 1,
			unit: "",
			name: r
		};
	}).filter((e) => e.name);
}
//#endregion
//#region src/purchases.ts
var U = {
	vegetables: [
		"mdi:carrot",
		"Vegetables and fruit",
		"Groente en fruit",
		"#3f8f5f"
	],
	meat: [
		"mdi:food-steak",
		"Meat, fish and plant-based",
		"Vlees, vis en vega",
		"#c0504d"
	],
	dairy: [
		"mdi:cheese",
		"Dairy, cheese and eggs",
		"Zuivel, kaas en eieren",
		"#d9a441"
	],
	bread: [
		"mdi:bread-slice-outline",
		"Bread and breakfast",
		"Brood en ontbijt",
		"#b07a3c"
	],
	drinks: [
		"mdi:cup-outline",
		"Drinks",
		"Drinken",
		"#4a8fc4"
	],
	alcohol: [
		"mdi:glass-wine",
		"Beer and wine",
		"Bier en wijn",
		"#8a4f7d"
	],
	snacks: [
		"mdi:cookie-outline",
		"Snacks and sweets",
		"Snacks en snoep",
		"#d9775a"
	],
	meals: [
		"mdi:pizza",
		"Ready meals and frozen",
		"Kant-en-klaar en diepvries",
		"#6c79c4"
	],
	pantry: [
		"mdi:pasta",
		"Pasta, rice and sauces",
		"Pasta, rijst en sauzen",
		"#a0a04a"
	],
	household: [
		"mdi:spray-bottle",
		"Household and pets",
		"Huishouden en huisdier",
		"#5aa3a3"
	],
	care: [
		"mdi:lotion-plus-outline",
		"Care and baby",
		"Verzorging en baby",
		"#b77fb0"
	],
	home: [
		"mdi:flower-outline",
		"Home and flowers",
		"Huis en bloemen",
		"#7da35a"
	],
	other: [
		"mdi:basket-outline",
		"Other",
		"Overig",
		"#8b8f98"
	]
}, rr = (e, t) => {
	let n = U[e] || U.other;
	return t(n[1], n[2]);
};
function ir(e, t, n = 12) {
	let [r, i] = t.split("-").map(Number), a = new Map(e.map((e) => [e.month, e])), o = Array.from({ length: n }, (e, t) => {
		let o = r * 12 + i - 1 - (n - 1 - t), s = `${Math.floor(o / 12)}-${String(o % 12 + 1).padStart(2, "0")}`;
		return a.get(s) || {
			month: s,
			count: 0,
			total: 0,
			saved: 0,
			kinds: {}
		};
	}), s = o.findIndex((e) => e.count);
	return s < 0 ? o.slice(-1) : o.slice(Math.min(s, n - 1));
}
function ar(e, t, n) {
	return e.weight ? e.weight.replace(/[\d.]+/, (e) => n(Number(e))) : e.quantity === 1 ? "" : `${n(e.quantity)} ×${e.price === void 0 ? "" : ` ${t(e.price)}`}`;
}
var or = (e, t) => ({
	ah_login: t("Albert Heijn does not accept this. A code works once and only for a short time: sign in again and paste the new one right away.", "Albert Heijn accepteert dit niet. Een code werkt één keer en maar kort: log opnieuw in en plak de nieuwe meteen."),
	ah_blocked: t("Albert Heijn refuses it at the moment. That is not because of your code; try again tomorrow.", "Albert Heijn weigert het op dit moment. Dat ligt niet aan je code; probeer het morgen opnieuw."),
	ah_error: t("Albert Heijn does not answer as expected. Try again later.", "Albert Heijn geeft geen goed antwoord. Probeer het later opnieuw."),
	finance_locked: t("The page is locked. Open Finance and give the code.", "De pagina is vergrendeld. Open Financiën en geef de code."),
	unauthorized: t("You are not allowed to see what is spent. A parent can change that in Settings, with the family member.", "Je mag de uitgaven niet bekijken. Een ouder kan dat aanpassen in Instellingen, bij het gezinslid.")
})[e] || t("That did not work. Try again.", "Dat lukte niet. Probeer het opnieuw."), W = class extends j {
	constructor(...e) {
		super(...e), this.language = "en", this.problem = "", this.busy = !1, this.started = !1, this.about = ["purchases"], this.s = (e, t) => this.language.startsWith("nl") ? t : e, this.money = (e) => new Intl.NumberFormat(this.language, {
			style: "currency",
			currency: "EUR"
		}).format(e), this.number = (e) => new Intl.NumberFormat(this.language, { maximumFractionDigits: 3 }).format(e);
	}
	day(e, t = {
		weekday: "short",
		day: "numeric",
		month: "long"
	}) {
		let [n, r, i] = e.split("-").map(Number);
		return new Date(n, r - 1, i || 1).toLocaleDateString(this.language, t);
	}
	call(e, t = {}) {
		return this.hass.callWS({
			type: `family_organizer/${e}`,
			...t
		});
	}
	why(e) {
		return or(e?.code || "", this.s);
	}
	willUpdate(e) {
		this.hass && !this.started && this.isConnected && (this.started = !0, this.begin());
	}
	async begin() {
		this.load();
		try {
			let e = await this.hass.connection.subscribeMessage((e) => {
				(!e?.resource || this.about.includes(e.resource)) && this.load();
			}, { type: "family_organizer/subscribe" });
			this.isConnected ? this.stop = e : e();
		} catch {}
	}
	disconnectedCallback() {
		this.stop?.(), this.stop = void 0, this.started = !1, super.disconnectedCallback();
	}
	async load() {}
	async lineChanged(e) {}
	async nameLine(e, t, n, r, i = !1) {
		this.busy = !0, this.problem = "";
		try {
			await this.call("finance_line_for", {
				purchase_id: e,
				index: t,
				person: r || null,
				remember: i
			}), this.lineAsk = r && !i ? {
				purchase: e,
				index: t,
				name: n.name,
				person: r
			} : void 0, await this.lineChanged(e);
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			this.busy = !1;
		}
	}
	lineFor(e, t, n, r) {
		if (!r.length || !((n.amount || 0) > 0)) return O;
		let i = this.lineAsk?.purchase === e && this.lineAsk.index === t ? this.lineAsk : void 0, a = r.find((e) => e.id === i?.person)?.name;
		return E`<select class=${`for ${n.for?.person ? "named" : ""}`} ?disabled=${this.busy} aria-label=${this.s(`For whom was ${n.name}`, `Voor wie was ${n.name}`)} @change=${(r) => void this.nameLine(e, t, n, r.target.value)}><option value="" .selected=${P(!n.for?.person)}>${this.s("For whom?", "Voor wie?")}</option>${r.map((e) => E`<option value=${e.id} .selected=${P(e.id === n.for?.person)}>${e.name}</option>`)}</select>
      ${i ? E`<span class="always" role="status">${this.s(`Always for ${a}?`, `Voortaan altijd voor ${a}?`)} <button ?disabled=${this.busy} @click=${() => void this.nameLine(e, t, n, i.person, !0)}>${this.s("Yes", "Ja")}</button><button class="text" @click=${() => {
			this.lineAsk = void 0;
		}}>${this.s("No", "Nee")}</button></span>` : O}`;
	}
	status() {
		let e = this.ah;
		if (!e?.connected) return O;
		if (e.syncing) return E`<p class="status" role="status"><span class="spin"></span>${e.total ? this.s(`Reading receipts: ${e.done} of ${e.total}`, `Bonnen lezen: ${e.done} van ${e.total}`) : this.s("Looking for receipts…", "Bonnen zoeken…")}</p>`;
		let t = e.last ? new Date(e.last).toLocaleString(this.language, {
			day: "numeric",
			month: "long",
			hour: "2-digit",
			minute: "2-digit"
		}) : "", n = {
			login: this.s("Albert Heijn ended the login. Sign in again in Settings.", "Albert Heijn heeft de login beëindigd. Log opnieuw in bij Instellingen."),
			blocked: this.s("Albert Heijn refused to answer. It is tried again after a day.", "Albert Heijn weigerde te antwoorden. Over een dag wordt het opnieuw geprobeerd."),
			error: this.s("The last time did not work completely. It is tried again by itself.", "De laatste keer lukte niet helemaal. Het wordt vanzelf opnieuw geprobeerd.")
		};
		return E`${e.problem ? E`<p class="problem" role="alert">${n[e.problem]}</p>` : O}${t ? E`<p class="muted small">${this.s(`Last read on ${t}`, `Laatst gelezen op ${t}`)}</p>` : O}`;
	}
	static {
		this.shared = o`
    :host { display:block; } * { box-sizing:border-box; } h2,h3,h4,p,ul,ol,dl,dd { margin:0; } ul { list-style:none; padding:0; } h3 { font-size:17px; } h4 { font-size:14px; } .muted { color:var(--muted); } .small { font-size:12.5px; } .problem { color:var(--error-color,#bb342f); font-weight:600; }
    button,input,select { font:inherit; color:inherit; } button { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:44px; padding:8px 16px; border:1px solid var(--line); border-radius:999px; background:var(--surface); font-weight:650; cursor:pointer; } button:disabled { opacity:.5; cursor:not-allowed; } button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible { outline:3px solid var(--orange); outline-offset:2px; } .primary { background:var(--orange-fill,#a33b18); border-color:transparent; color:#fff; } .text { border-color:transparent; background:transparent; color:var(--muted); padding:8px 10px; }
    input,select { width:100%; min-height:44px; padding:9px 13px; border:1px solid var(--line); border-radius:14px; background:var(--surface); } ha-icon { --mdc-icon-size:20px; flex:none; }
    .status { display:flex; align-items:center; gap:9px; font-weight:600; } .spin { width:16px; height:16px; flex:none; border:2px solid var(--line); border-top-color:var(--orange); border-radius:50%; animation:spin 1s linear infinite; } @keyframes spin { to { transform:rotate(1turn); } } @media (prefers-reduced-motion: reduce) { .spin { animation:none; } }
    .row { display:flex; flex-wrap:wrap; align-items:center; gap:10px; }
    select.for { width:auto; max-width:150px; min-height:36px; padding:5px 10px; font-size:13px; color:var(--muted); } select.for.named { color:var(--text); font-weight:600; border-color:var(--green); } .lines li { flex-wrap:wrap; align-items:center; } .lines li>span:first-child { flex:1 1 80px; } .lines li>select.for~b { min-width:62px; text-align:right; } .always { order:1; flex:1 1 100%; display:flex; flex-wrap:wrap; align-items:center; gap:8px; padding:4px 0 6px; font-weight:600; } .always button { min-height:36px; padding:5px 14px; }
  `;
	}
};
H([M({ attribute: !1 })], W.prototype, "hass", void 0), H([M()], W.prototype, "language", void 0), H([N()], W.prototype, "ah", void 0), H([N()], W.prototype, "problem", void 0), H([N()], W.prototype, "busy", void 0), H([N()], W.prototype, "lineAsk", void 0);
var G = class extends W {
	constructor(...e) {
		super(...e), this.lists = [], this.canAdd = !1, this.people = [], this.tab = "receipts", this.months = [], this.month = "", this.count = 0, this.search = "", this.open = {}, this.picked = /* @__PURE__ */ new Set(), this.target = "", this.told = "", this.wait = 0, this.sequence = 0;
	}
	async lineChanged(e) {
		let t = await this.call("purchase", { purchase_id: e });
		e in this.open && (this.open = {
			...this.open,
			[e]: t
		});
	}
	get today() {
		let e = /* @__PURE__ */ new Date();
		return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
	}
	async load() {
		let e = ++this.sequence, t = this.month || this.today.slice(0, 7), n = this.search.trim();
		try {
			let [r, i] = await Promise.all([this.call("ah_state"), this.call("purchases", { limit: 1 })]), a = this.month || (i.months.some((e) => e.month === t) ? t : i.months[0]?.month || t), o = await this.call("purchases", n ? {
				search: n,
				limit: 200
			} : {
				since: `${a}-01`,
				until: `${a}-31`,
				limit: 200
			});
			if (e !== this.sequence) return;
			this.ah = r, this.months = i.months, this.month = a, this.items = o.items, this.count = o.count, this.problem = "";
		} catch (t) {
			e === this.sequence && (this.problem = this.why(t));
		}
	}
	find(e) {
		this.search = e, clearTimeout(this.wait), this.wait = window.setTimeout(() => void this.load(), 250);
	}
	async toggle(e) {
		if (e in this.open) {
			let { [e]: t, ...n } = this.open;
			this.open = n;
			return;
		}
		this.open = {
			...this.open,
			[e]: null
		};
		try {
			let t = await this.call("purchase", { purchase_id: e });
			e in this.open && (this.open = {
				...this.open,
				[e]: t
			});
		} catch (t) {
			let { [e]: n, ...r } = this.open;
			this.open = r, this.problem = this.why(t);
		}
	}
	async choose(e) {
		if (this.tab = e, this.problem = "", this.told = "", e !== "receipts" && this.ah?.connected) {
			this.busy = !0;
			try {
				e === "list" ? (this.shopping = await this.call("ah_list"), this.picked = new Set(this.shopping.filter((e) => !e.checked).map((e) => e.id)), this.target ||= this.lists[0]?.id || "") : this.bonus = await this.call("ah_bonus");
			} catch (e) {
				this.problem = this.why(e);
			} finally {
				this.busy = !1;
			}
		}
	}
	async copy() {
		this.busy = !0, this.problem = "";
		try {
			let { added: e } = await this.call("ah_list_copy", {
				list_id: this.target,
				items: [...this.picked]
			});
			this.told = this.s(`${e} on ${this.lists.find((e) => e.id === this.target)?.name}.`, `${e} op ${this.lists.find((e) => e.id === this.target)?.name} gezet.`), this.picked = /* @__PURE__ */ new Set();
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			this.busy = !1;
		}
	}
	async renew() {
		this.busy = !0;
		try {
			let e = await this.call("ah_sync");
			this.ah = e, e.started || (this.told = this.s("Just read; there is nothing new yet.", "Net nog gelezen; er is nog niets nieuws."));
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			this.busy = !1;
		}
	}
	render() {
		return this.ah ? !this.ah.connected && !this.ah.count ? E`<section class="card center"><ha-icon icon="mdi:receipt-text-outline"></ha-icon><h3>${this.s("No receipts yet", "Nog geen bonnen")}</h3><p class="muted">${this.s("Connect Albert Heijn in Settings; then your receipts show up here by themselves.", "Koppel Albert Heijn bij Instellingen; dan komen je bonnen hier vanzelf.")}</p><button class="primary" @click=${() => this.dispatchEvent(new CustomEvent("settings"))}>${this.s("To Settings", "Naar Instellingen")}</button></section>` : E`<nav class="tabs" role="tablist" aria-label="Albert Heijn">${[
			[
				"receipts",
				"mdi:receipt-text-outline",
				this.s("Receipts", "Bonnen")
			],
			[
				"list",
				"mdi:format-list-checks",
				this.s("AH list", "AH-lijst")
			],
			[
				"bonus",
				"mdi:tag-outline",
				"Bonus"
			]
		].map(([e, t, n]) => E`<button role="tab" aria-selected=${this.tab === e} class=${this.tab === e ? "active" : ""} @click=${() => void this.choose(e)}><ha-icon icon=${t}></ha-icon>${n}</button>`)}</nav>
      ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}${this.told ? E`<p class="told" role="status">${this.told}</p>` : O}
      ${this.tab === "receipts" ? this.receipts() : this.tab === "list" ? this.shoppingList() : this.offers()}` : E`<p class=${this.problem ? "problem" : "muted"} role="status">${this.problem || this.s("Loading…", "Laden…")}</p>`;
	}
	receipts() {
		let e = ir(this.months, this.today), t = Math.max(...e.map((e) => e.total), 1), n = this.months.find((e) => e.month === this.month), r = (e) => this.day(`${e}-01`, {
			month: "long",
			year: "numeric"
		}), i = Object.entries(n?.kinds || {}), a = Math.max(...i.map(([, e]) => e), 1), o = this.months.filter((t) => t.month < this.month && t.month >= e[0].month).slice(0, 6), s = o.length ? o.reduce((e, t) => e + t.total, 0) / o.length : 0;
		return E`<div class="split"><section class="card"><div class="head"><h3>${r(this.month)}</h3><b class="total">${this.money(n?.total || 0)}</b></div>
        <p class="muted small">${[
			this.s(`${n?.count || 0} ${n?.count === 1 ? "receipt" : "receipts"}`, `${n?.count || 0} ${n?.count === 1 ? "bon" : "bonnen"}`),
			n?.saved ? this.s(`${this.money(n.saved)} bonus`, `${this.money(n.saved)} bonus`) : "",
			s ? this.s(`usually ${this.money(s)}`, `gemiddeld ${this.money(s)}`) : ""
		].filter(Boolean).join(" · ")}</p>
        <div class="bars" role="group" aria-label=${this.s("Choose a month", "Kies een maand")}>${e.map((e) => E`<button class=${e.month === this.month ? "active" : ""} aria-pressed=${e.month === this.month} aria-label=${`${r(e.month)}: ${this.money(e.total)}`} @click=${() => {
			this.month = e.month, this.search = "", this.load();
		}}><span style=${`height:${Math.round(e.total / t * 100)}%`}></span><small>${this.day(`${e.month}-01`, { month: "short" }).replace(".", "")}</small></button>`)}</div>
        ${i.length ? E`<ul class="kinds">${i.map(([e, t]) => E`<li><ha-icon icon=${(U[e] || U.other)[0]} style=${`color:${(U[e] || U.other)[3]}`}></ha-icon><div><span>${rr(e, this.s)}</span><i style=${`width:${Math.max(t / a * 100, 1.5)}%;background:${(U[e] || U.other)[3]}`}></i></div><b>${this.money(t)}</b></li>`)}</ul>` : O}</section>
      <section class="card"><div class="head"><h3>${this.search.trim() ? this.s("Found", "Gevonden") : this.s("Receipts", "Bonnen")}</h3>${this.ah.connected ? E`<button class="text" ?disabled=${this.busy || this.ah.syncing} @click=${() => void this.renew()}><ha-icon icon="mdi:refresh"></ha-icon>${this.s("Read now", "Nu ophalen")}</button>` : O}</div>
        ${this.status()}
        <input type="search" .value=${this.search} placeholder=${this.s("Search in all receipts, such as coffee", "Zoek in alle bonnen, bijvoorbeeld koffie")} aria-label=${this.s("Search in all receipts", "Zoek in alle bonnen")} @input=${(e) => this.find(e.target.value)}>
        ${this.items?.length ? E`<ul class="list">${this.items.map((e) => this.purchase(e))}</ul>${this.count > this.items.length ? E`<p class="muted small">${this.s(`The newest ${this.items.length} of ${this.count}.`, `De nieuwste ${this.items.length} van ${this.count}.`)}</p>` : O}` : E`<p class="muted">${this.search.trim() ? this.s("Nothing found.", "Niets gevonden.") : this.s("Nothing in this month.", "Niets in deze maand.")}</p>`}</section></div>`;
	}
	purchase(e) {
		let t = e.id in this.open, n = this.open[e.id];
		return E`<li><button class="purchase" aria-expanded=${t} @click=${() => void this.toggle(e.id)}><ha-icon icon=${e.kind === "online" ? "mdi:truck-outline" : "mdi:store-outline"}></ha-icon><span><b>${this.day(e.date, this.search.trim() ? {
			day: "numeric",
			month: "long",
			year: "numeric"
		} : void 0)}${e.kind === "store" && e.time ? ` · ${e.time}` : ""}</b><small class="muted">${[e.kind === "online" ? this.s("Online order", "Online bestelling") : e.place || e.shop, e.count ? e.count === 1 ? this.s("1 product", "1 product") : this.s(`${e.count} products`, `${e.count} producten`) : ""].filter(Boolean).join(" · ")}</small></span><b>${e.total === null ? "?" : this.money(e.total)}</b><ha-icon icon=${t ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon></button>
      ${e.found && !t ? E`<ul class="lines">${e.found.map((e) => this.line(e))}</ul>` : O}
      ${t ? n ? E`<div class="receipt"><ul class="lines">${n.lines.map((t, n) => this.line(t, e.id, n))}${n.discounts.map((e) => E`<li class="minus"><span>${e.name}</span><b>−${this.money(e.amount)}</b></li>`)}</ul>
        ${n.lines.length ? O : E`<p class="muted small">${this.s("Albert Heijn does not tell what was on it.", "Albert Heijn vertelt niet wat erop stond.")}</p>`}
        ${n.estimated ? E`<p class="muted small">${this.s("Of an online order only the total is exact; these are the prices in the shop, without bonus.", "Van een online bestelling klopt alleen het totaal precies; dit zijn de winkelprijzen, zonder bonus.")}</p>` : O}
        ${n.payments.length > 1 ? E`<p class="muted small">${n.payments.map((e) => `${e.method.toLowerCase()} ${this.money(e.amount)}`).join(" · ")}</p>` : O}</div>` : E`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : O}</li>`;
	}
	line(e, t = "", n = 0) {
		let r = ar(e, this.money, this.number);
		return E`<li><span title=${e.receipt_name || ""}>${e.name}${e.size || r ? E`<small class="muted">${[r, e.size].filter(Boolean).join(" · ")}</small>` : O}${e.deposit ? E`<small class="muted">${this.s("deposit", "statiegeld")} ${this.money(e.deposit)}</small>` : O}</span>${t ? this.lineFor(t, n, e, this.people) : O}<b>${e.amount === void 0 ? "" : this.money(e.amount)}</b></li>`;
	}
	off() {
		return E`<p class="muted">${this.s("For this you have to be signed in at Albert Heijn, in Settings.", "Hiervoor moet je ingelogd zijn bij Albert Heijn, in Instellingen.")}</p>`;
	}
	shoppingList() {
		if (!this.ah.connected) return this.off();
		if (!this.shopping) return this.busy ? E`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : O;
		let e = (e, t) => {
			let n = new Set(this.picked);
			t ? n.add(e) : n.delete(e), this.picked = n;
		};
		return E`<section class="card narrow"><h3>${this.s("Your list in the app of Albert Heijn", "Je lijst in de app van Albert Heijn")}</h3><p class="muted small">${this.s("Put them on a list of the family. The list at Albert Heijn stays as it is.", "Zet ze op een lijstje van het gezin. De lijst bij Albert Heijn blijft zoals hij is.")}</p>
      ${this.shopping.length ? E`<ul class="pick">${this.shopping.map((t) => E`<li><label><input type="checkbox" .checked=${this.picked.has(t.id)} @change=${(n) => e(t.id, n.target.checked)}><span>${t.quantity > 1 ? `${t.quantity}× ` : ""}${t.name}<small class="muted">${[
			t.size,
			t.bonus,
			t.checked ? this.s("checked off", "afgevinkt") : ""
		].filter(Boolean).join(" · ")}</small></span>${t.price === null ? O : E`<b>${this.money(t.price)}</b>`}</label></li>`)}</ul>
        ${this.canAdd && this.lists.length ? E`<div class="row"><select aria-label=${this.s("List", "Lijstje")} @change=${(e) => {
			this.target = e.target.value;
		}}>${this.lists.map((e) => E`<option value=${e.id} .selected=${P(e.id === this.target)}>${e.name}</option>`)}</select><button class="primary" ?disabled=${this.busy || !this.picked.size} @click=${() => void this.copy()}>${this.s(`Put ${this.picked.size} on this list`, `Zet ${this.picked.size} op dit lijstje`)}</button></div>` : O}` : E`<p class="muted">${this.s("The list is empty.", "De lijst is leeg.")}</p>`}</section>`;
	}
	offers() {
		if (!this.ah.connected) return this.off();
		if (!this.bonus) return this.busy ? E`<p class="status"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : O;
		let e = (e, t, n) => E`<section class="card"><h3>${e}</h3><p class="muted small">${n}</p>${t.length ? E`<ul class="lines">${t.map((e) => E`<li><span>${e.name}<small class="muted">${[e.discount, e.end ? this.s(`until ${this.day(e.end, {
			day: "numeric",
			month: "long"
		})}`, `t/m ${this.day(e.end, {
			day: "numeric",
			month: "long"
		})}`) : ""].filter(Boolean).join(" · ")}</small>${e.active === !1 ? E`<small class="todo">${this.s("Still to activate in the AH app", "Nog activeren in de AH-app")}</small>` : O}</span><b>${e.price === null ? "" : this.money(e.price)}${e.was !== null && e.was !== e.price ? E`<s>${this.money(e.was)}</s>` : O}</b></li>`)}</ul>` : E`<p class="muted">${this.s("Nothing this week.", "Niets deze week.")}</p>`}</section>`;
		return E`<div class="split">${e(this.s("Personal bonus", "Persoonlijke bonus"), this.bonus.personal, this.s("Only for your own bonus card.", "Alleen voor je eigen bonuskaart."))}${e(this.s("Bonus on what you buy", "Bonus op wat jullie kopen"), this.bonus.bought, this.s("Offers on products that you bought before.", "Aanbiedingen op producten die je eerder kocht."))}</div>`;
	}
	static {
		this.styles = [W.shared, o`
    :host { display:grid; gap:16px; } .card { display:grid; align-content:start; gap:12px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center ha-icon { --mdc-icon-size:40px; color:var(--orange); } .narrow { max-width:640px; }
    .tabs { display:flex; gap:4px; width:fit-content; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); } .tabs button { border:0; background:transparent; color:var(--muted); white-space:nowrap; } .tabs .active { background:var(--orange-soft); color:var(--orange); }
    .split { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; align-items:start; } .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .head h3::first-letter { text-transform:uppercase; } .total { font-size:26px; letter-spacing:-.5px; } .told { font-weight:600; color:var(--green); }
    .bars { display:flex; align-items:stretch; gap:4px; height:132px; } .bars button { flex:1 1 0; min-width:0; max-width:64px; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .bars span { width:min(70%,30px); min-height:3px; border-radius:6px 6px 2px 2px; background:color-mix(in srgb,var(--orange) 38%,var(--line)); } .bars small { font-size:11px; color:var(--muted); } .bars .active span { background:var(--orange); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover { background:var(--soft); }
    .kinds { display:grid; gap:10px; } .kinds li { display:flex; align-items:center; gap:11px; font-size:13.5px; } .kinds div { flex:1; min-width:0; display:grid; gap:4px; } .kinds i { height:6px; border-radius:3px; } .kinds b,.lines b,.purchase>b { font-variant-numeric:tabular-nums; white-space:nowrap; }
    .list>li { border-top:1px solid var(--line); } .list>li:first-child { border-top:0; } .purchase { width:100%; justify-content:flex-start; gap:12px; padding:10px 4px; border:0; border-radius:12px; background:transparent; text-align:left; } .purchase:hover { background:var(--soft); } .purchase>span { flex:1; min-width:0; display:grid; } .purchase small { font-weight:400; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .purchase ha-icon { color:var(--muted); }
    .receipt { display:grid; gap:8px; padding:2px 4px 14px 36px; } .lines { display:grid; gap:9px; font-size:13.5px; } .list>li>.lines { padding:0 4px 14px 36px; } .lines li { display:flex; justify-content:space-between; gap:14px; } .lines span { min-width:0; overflow-wrap:anywhere; } .lines small { display:block; font-size:12px; } .lines b { font-weight:600; text-align:right; } .lines s { display:block; font-weight:400; font-size:12px; color:var(--muted); } .minus { color:var(--green); } .todo { color:var(--orange); font-weight:600; }
    .pick label { display:flex; align-items:center; gap:12px; min-height:48px; padding:6px 0; border-top:1px solid var(--line); cursor:pointer; } .pick li:first-child label { border-top:0; } .pick input { width:20px; min-height:20px; height:20px; flex:none; accent-color:var(--orange); } .pick span { flex:1; min-width:0; } .pick small { display:block; } .row select { flex:1 1 160px; width:auto; }
    @media (max-width: 900px) { .split { grid-template-columns:minmax(0,1fr); } } @media (max-width: 480px) { .card { padding:16px; } .tabs { width:100%; } .tabs button { flex:1; padding:8px; } .receipt,.list>li>.lines { padding-left:4px; } }
  `];
	}
};
H([M({ attribute: !1 })], G.prototype, "lists", void 0), H([M({ type: Boolean })], G.prototype, "canAdd", void 0), H([M({ attribute: !1 })], G.prototype, "people", void 0), H([N()], G.prototype, "tab", void 0), H([N()], G.prototype, "months", void 0), H([N()], G.prototype, "month", void 0), H([N()], G.prototype, "items", void 0), H([N()], G.prototype, "count", void 0), H([N()], G.prototype, "search", void 0), H([N()], G.prototype, "open", void 0), H([N()], G.prototype, "shopping", void 0), H([N()], G.prototype, "picked", void 0), H([N()], G.prototype, "target", void 0), H([N()], G.prototype, "bonus", void 0), H([N()], G.prototype, "told", void 0);
var sr = class extends W {
	constructor(...e) {
		super(...e), this.asking = !1, this.leaving = !1;
	}
	async load() {
		try {
			this.ah = await this.call("ah_state"), this.ah.connected && this.ah.problem !== "login" && !this.busy && (this.asking = !1);
		} catch (e) {
			this.problem = this.why(e);
		}
	}
	async connect(e) {
		e.preventDefault();
		let t = e.currentTarget, n = String(new FormData(t).get("code") || "").trim();
		if (n) {
			this.busy = !0, this.problem = "";
			try {
				this.ah = await this.call("ah_connect", { code: n }), this.asking = !1;
			} catch (e) {
				this.problem = this.why(e);
			} finally {
				this.busy = !1, t.reset();
			}
		}
	}
	async disconnect(e) {
		this.busy = !0, this.problem = "";
		try {
			this.ah = await this.call("ah_disconnect", { forget: e }), this.leaving = !1;
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			this.busy = !1;
		}
	}
	render() {
		let e = this.ah, t = !!e?.login_url, n = e?.count || 0;
		return E`<div class="stack"><p class="muted">${this.s("Reads your receipts, online orders, list and bonus. It only looks: it never orders or changes anything at Albert Heijn.", "Leest je kassabonnen, online bestellingen, lijst en bonus. Het kijkt alleen: het bestelt of verandert nooit iets bij Albert Heijn.")}</p>
      ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}
      ${e ? E`${e.connected ? E`<p class="ok"><ha-icon icon="mdi:check-circle"></ha-icon>${this.s("Connected", "Gekoppeld")}</p>` : O}${this.status()}
        ${n ? E`<p class="muted small">${this.s(`${n} receipts and orders since ${this.day(e.since, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}.`, `${n} bonnen en bestellingen sinds ${this.day(e.since, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}.`)}</p>` : O}
        <div class="row">${n || e.connected ? E`<button @click=${() => this.dispatchEvent(new CustomEvent("purchases"))}>${this.s("See the receipts", "Bonnen bekijken")}</button>` : O}
          ${t && !this.asking && (!e.connected || e.problem === "login") ? E`<button class="primary" @click=${() => {
			this.asking = !0, this.problem = "";
		}}>${e.connected ? this.s("Sign in again", "Opnieuw inloggen") : this.s("Connect", "Koppelen")}</button>` : O}
          ${t && e.connected && !this.leaving ? E`<button class="text" @click=${() => {
			this.leaving = !0;
		}}>${this.s("Disconnect", "Ontkoppelen")}</button>` : O}</div>
        ${this.leaving ? E`<div class="ask"><p>${this.s("The login is removed from Home Assistant. Do you want to keep the receipts?", "De login verdwijnt uit Home Assistant. Wil je de bonnen bewaren?")}</p><div class="row"><button ?disabled=${this.busy} @click=${() => void this.disconnect(!1)}>${this.s("Keep the receipts", "Bonnen bewaren")}</button><button ?disabled=${this.busy} @click=${() => void this.disconnect(!0)}>${this.s("Remove them too", "Ook verwijderen")}</button><button class="text" @click=${() => {
			this.leaving = !1;
		}}>${this.s("Cancel", "Annuleren")}</button></div></div>` : O}
        ${this.asking && t ? this.steps(e.login_url) : O}` : this.problem ? O : E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`}</div>`;
	}
	steps(e) {
		return E`<form class="ask" @submit=${(e) => void this.connect(e)}><h4>${this.s("Sign in once, on a computer", "Eén keer inloggen, op een computer")}</h4><p class="muted small">${this.s("Your password only goes to Albert Heijn. This program gets a code.", "Je wachtwoord gaat alleen naar Albert Heijn. Dit programma krijgt een code.")}</p>
      <ol><li><a href=${e} target="_blank" rel="noopener noreferrer">${this.s("Open the login page of Albert Heijn", "Open de inlogpagina van Albert Heijn")}</a> ${this.s("and do not sign in yet.", "en log nog niet in.")}</li>
        <li>${this.s("Press F12 there, choose the tab Network and switch on Preserve log.", "Druk daar op F12, kies het tabblad Netwerk en zet Logboek behouden aan.")}</li>
        <li>${this.s("Sign in. The page then seems to hang; that is how it should be. With two-step sign-in the page sometimes crashes; then there is no code.", "Log in. Daarna lijkt de pagina te blijven hangen; dat hoort zo. Met inloggen in twee stappen crasht de pagina soms; dan komt er geen code.")}</li>
        <li>${this.s("Type code= in the filter of Network. Right-click the line login-exit?code=… and copy the URL.", "Typ code= in het filter van Netwerk. Klik met rechts op de regel login-exit?code=… en kopieer de URL.")}</li>
        <li>${this.s("Paste it here right away: the code only works for a short time.", "Plak hem hier meteen: de code werkt maar kort.")}</li></ol>
      <label>${this.s("Copied address or code", "Gekopieerd adres of code")}<input name="code" autocomplete="off" spellcheck="false" placeholder="appie://login-exit?code=…" required></label>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.busy ? this.s("Connecting…", "Koppelen…") : this.s("Connect", "Koppelen")}</button><button type="button" class="text" @click=${() => {
			this.asking = !1, this.problem = "";
		}}>${this.s("Cancel", "Annuleren")}</button></div>
      <p class="muted small">${this.s("This is not an official connection. Albert Heijn can change or close it, and may not like it. The login is kept in Home Assistant, and so in its backups too.", "Dit is geen officiële koppeling. Albert Heijn kan hem veranderen of afsluiten, en kan er bezwaar tegen hebben. De login staat in Home Assistant, en dus ook in de back-ups daarvan.")}</p></form>`;
	}
	static {
		this.styles = [W.shared, o`
    .stack { display:grid; gap:12px; } .ok { display:flex; align-items:center; gap:8px; font-weight:650; color:var(--green); } .ask { display:grid; gap:12px; padding:16px; border:1px solid var(--line); border-radius:18px; background:var(--soft); } ol { display:grid; gap:8px; padding-left:20px; font-size:13.5px; } a { color:var(--orange); font-weight:650; } label { display:grid; gap:6px; font-size:13px; font-weight:600; }
  `];
	}
};
H([N()], sr.prototype, "asking", void 0), H([N()], sr.prototype, "leaving", void 0), customElements.get("family-organizer-purchases") || customElements.define("family-organizer-purchases", G), customElements.get("family-organizer-ah-setup") || customElements.define("family-organizer-ah-setup", sr);
//#endregion
//#region node_modules/lit-html/directives/repeat.js
var cr = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, lr = Be(class extends Ve {
	constructor(e) {
		if (super(e), e.type !== ze.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = Xe(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = qe(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = qe(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = qe(i[d], a[m]), Ke(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = qe(i[f], a[p]), Ke(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = cr(o, p, m), u = cr(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = Ke(e, i[d]);
					qe(t, a[p]), c[p] = t;
				} else c[p] = qe(n, a[p]), Ke(e, i[d], n), i[t] = null;
				p++;
			} else Ze(i[f]), f--;
		} else Ze(i[d]), d++;
		for (; p <= m;) {
			let t = Ke(e, c[m + 1]);
			qe(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && Ze(e);
		}
		return this.ut = o, Ye(e, c), D;
	}
}), K = "family", ur = (e) => [...new Map(e.split(/[,\n]/).map((e) => e.trim()).filter(Boolean).map((e) => [e.toLowerCase(), e])).values()];
function q(e, t) {
	let [n, r] = e.split("-").map(Number), i = n * 12 + r - 1 + t;
	return `${Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, "0")}`;
}
function dr(e) {
	let t = e.replace(/[\s€]/g, "");
	if (!/^-?[\d.,]+$/.test(t)) return;
	let n = Math.max(t.lastIndexOf(","), t.lastIndexOf(".")), r = n < 0 ? 0 : t.length - n - 1;
	t = n >= 0 && r <= 2 ? `${t.slice(0, n).replace(/[.,]/g, "")}.${t.slice(n + 1) || "0"}` : t.replace(/[.,]/g, "");
	let i = Math.round(Number(t) * 100);
	return Number.isFinite(i) && t !== "" && t !== "-" ? i : void 0;
}
var fr = (e, t) => new Intl.NumberFormat(t, {
	useGrouping: !1,
	minimumFractionDigits: e % 100 ? 2 : 0,
	maximumFractionDigits: 2
}).format(e / 100);
function pr(e) {
	return e.groups.filter((e) => !e.income).flatMap((e) => e.categories.map((t) => ({
		...t,
		group: e.name
	}))).filter((e) => e.total > 0).sort((e, t) => t.total - e.total);
}
function mr(e) {
	return e.reduce((e, t) => ({
		budget: e.budget + t.budget,
		total: e.total + t.total,
		left: e.left + t.left
	}), {
		budget: 0,
		total: 0,
		left: 0
	});
}
function hr(e) {
	let t = e.total + e.left;
	return {
		part: t > 0 ? Math.min(Math.max(e.total / t, 0), 1) : +(e.total > 0),
		over: e.left < 0
	};
}
function gr(e, t, n = 6) {
	let r = e.filter((e) => e.month < t).slice(-n);
	return r.length < 2 ? void 0 : Math.round(r.reduce((e, t) => e + t.out, 0) / r.length);
}
var _r = (e, t, n = "") => ({
	actual_login: t("Actual does not accept the password. Check it and try again.", "Actual accepteert het wachtwoord niet. Controleer het en probeer het opnieuw."),
	actual_address: t("Nothing answers at this address, or it is not Actual. Check the address and the port.", "Op dit adres antwoordt niets, of het is geen Actual. Controleer het adres en de poort."),
	actual_budget: t("There is no budget on this server yet, or it was removed. Make one in Actual first.", "Op deze server staat nog geen budget, of het is verwijderd. Maak er eerst een in Actual."),
	actual_locked: t("This budget is encrypted with a password of its own. Family Organizer cannot open that. Switch encryption off in Actual.", "Dit budget is versleuteld met een eigen wachtwoord. Dat kan Family Organizer niet openen. Zet de versleuteling uit in Actual."),
	actual_certificate: t("The certificate of Actual has changed. Connect again in Settings.", "Het certificaat van Actual is veranderd. Koppel opnieuw in Instellingen."),
	actual_gone: t("This was changed or removed in Actual in the meantime. What you see now is up to date again.", "Dit is intussen in Actual veranderd of verwijderd. Wat je nu ziet is weer bijgewerkt."),
	finance_wrong: t("That code is not right.", "Die code klopt niet."),
	finance_wait: t(`Too many wrong codes. Wait ${n || "a few"} minutes.`, `Te vaak een verkeerde code. Wacht ${n || "een paar"} ${n === "1" ? "minuut" : "minuten"}.`),
	finance_locked: t("The page is locked. Give the code again.", "De pagina is vergrendeld. Geef de code opnieuw."),
	finance_own_locked: t("Open your own accounts first with your code.", "Open eerst je eigen rekeningen met je code."),
	finance_private: t("Only the owner can open these accounts.", "Alleen de eigenaar kan deze rekeningen openen."),
	finance_parts: t("Together that is more than what was paid.", "Samen is dat meer dan er betaald is."),
	actual_exists: t("There is one with this name already in Actual.", "Er is in Actual al een met deze naam."),
	finance_not_yours: t("This account belongs to somebody else. Only that person can give it away.", "Deze rekening is van iemand anders. Alleen diegene kan hem weggeven."),
	unauthorized: t("You are not allowed to do this. A parent can change that in Settings, with the family member.", "Dit mag je niet. Een ouder kan dat aanpassen in Instellingen, bij het gezinslid.")
})[e] || t("That did not work with Actual. Try again later.", "Dat lukte niet met Actual. Probeer het later opnieuw."), vr = (e, t) => ({
	login: t(`${e.name}: the bank wants permission again. Do that in Actual.`, `${e.name}: de bank wil opnieuw toestemming. Dat doe je in Actual.`),
	limit: t(`${e.name}: the bank was asked too often today. It works again tomorrow.`, `${e.name}: de bank is vandaag te vaak gevraagd. Morgen lukt het weer.`),
	first: t(`${e.name}: do the first time in Actual, with Bank sync.`, `${e.name}: doe de eerste keer in Actual, met Banksynchronisatie.`),
	unknown: t(`${e.name}: this kind of bank connection only works in Actual itself.`, `${e.name}: dit soort bankkoppeling werkt alleen in Actual zelf.`),
	failed: t(`${e.name}: the bank did not answer. It is tried again later.`, `${e.name}: de bank gaf geen antwoord. Later wordt het opnieuw geprobeerd.`)
})[e.problem], yr = "T001112", br = "loose", xr = "moved", Sr = "left", Cr = "short", wr = "the home", J = (e, t) => t.reduce((t, n) => t + (e[n] || 0), 0);
function Tr(e, t) {
	let n = [];
	for (let r = e; r <= t && n.length < 1200; r = q(r, 1)) n.push(r);
	return n;
}
var Er = (e) => e.whole.from && e.whole.until ? Tr(e.whole.from, e.whole.until) : [], Y = (e) => q(e, -12), Dr = (e, t) => t > 0 ? e / t - 1 : void 0;
function Or(e, t) {
	let n = (e, t, n, r) => ({
		id: e,
		name: t,
		group: e,
		group_name: "",
		months: n,
		price: r,
		post: null,
		chosen: []
	});
	return [
		...e.spending,
		n(br, t("Not sorted yet", "Nog niet ingedeeld"), e.loose.out, yr),
		n(xr, t("To own accounts", "Naar eigen rekeningen"), e.moved.out, null)
	].filter((e) => Object.values(e.months).some(Boolean));
}
function kr(e, t) {
	let n = (e, t, n) => ({
		id: e,
		name: t,
		group: e,
		group_name: "",
		months: n
	});
	return [
		...e.income,
		n(br, t("Not sorted yet", "Nog niet ingedeeld"), e.loose.in),
		n(xr, t("From own accounts", "Van eigen rekeningen"), e.moved.in)
	].filter((e) => Object.values(e.months).some(Boolean));
}
function Ar(e, t) {
	let n = (e) => e.reduce((e, n) => e + J(n.months, t), 0), r = n(e.income) + J(e.loose.in, t) + J(e.moved.in, t), i = n(e.spending) + J(e.loose.out, t) + J(e.moved.out, t);
	return {
		in: r,
		out: i,
		left: r - i
	};
}
function jr(e, t, n) {
	let r = t ? e.index[t] : void 0;
	if (!r) return;
	if (r[n]) return r[n];
	let i = Object.keys(r).filter((e) => e < n).sort().pop();
	return i && i >= q(n, -4) ? r[i] : void 0;
}
var Mr = (e) => Object.keys(e.index.T001112 || {}).sort().pop();
function Nr(e, t, n, r) {
	let i = {
		id: e.id,
		name: e.name,
		group: e.group_name,
		before: J(e.months, r),
		now: J(e.months, n)
	}, a = 0, o = 0;
	for (let s = 0; s < n.length; s++) {
		let c = jr(t, e.price, r[s]), l = jr(t, e.price, n[s]);
		if (!c || !l) return i;
		a += (e.months[r[s]] || 0) * l / c, o += l / c;
	}
	return n.length ? {
		...i,
		expected: Math.round(a),
		rate: i.before > 0 ? a / i.before - 1 : o / n.length - 1
	} : i;
}
function Pr(e, t, n, r) {
	let i = e.map((e) => Nr(e, t, n, r)).filter((e) => e.now || e.before), a = i.filter((e) => e.expected !== void 0), o = (e, t) => e.reduce((e, n) => e + t(n), 0), s = o(i, (e) => e.before), c = o(i, (e) => e.expected ?? e.before);
	return {
		rows: i,
		before: s,
		now: o(i, (e) => e.now),
		known: a.length > 0,
		expected: c,
		own: a.length && s > 0 ? c / s - 1 : void 0,
		general: n.length ? Nr({
			price: yr,
			months: {}
		}, t, n, r).rate : void 0
	};
}
function Fr(e) {
	return e.first ? Tr(e.first.slice(0, 7), e.today.slice(0, 7)).map((e) => e.slice(0, 4)).filter((e, t, n) => n.indexOf(e) === t).reverse() : [];
}
function Ir(e) {
	let t = Er(e).pop() || q(e.today.slice(0, 7), -1);
	return (e.first && e.first.slice(0, 7) > t ? e.today : t).slice(0, 4);
}
function Lr(e, t) {
	let n = Er(e), r = n.filter((e) => e.startsWith(t) && n.includes(Y(e)));
	return {
		now: r,
		before: r.map(Y)
	};
}
function Rr(e, t) {
	let n = Er(e), r = Mr(e.prices);
	return Fr(e).map((i) => {
		let a = n.filter((e) => e.startsWith(i)), o = Ar(e, a), s = (e) => Math.round(e / (a.length || 1)), c = r ? 0 : void 0;
		if (r) for (let n of t) for (let t of a) {
			let i = jr(e.prices, n.price, t), a = jr(e.prices, n.price, r);
			c += (n.months[t] || 0) * (i && a ? a / i : 1);
		}
		return {
			year: i,
			count: a.length,
			in: s(o.in),
			out: s(o.out),
			left: s(o.left),
			kept: o.in > 0 ? o.left / o.in : void 0,
			real: c === void 0 ? void 0 : s(c)
		};
	}).filter((e) => e.count);
}
var zr = [
	"housing",
	"energy",
	"insurance",
	"subscriptions",
	"education",
	"transport",
	"other",
	"clothing",
	"home",
	"health",
	"leisure",
	"household"
];
function Br(e, t) {
	let n = Er(e).slice(-12), r = (e) => J(e.months, n) / (n.length || 1), i = zr.map((n) => {
		let i = t.filter((e) => e.post === n);
		return {
			post: n,
			own: Math.round(i.reduce((e, t) => e + r(t), 0)),
			theirs: e.nibud?.amounts[n],
			names: i.filter((e) => Math.round(r(e))).map((e) => e.name)
		};
	}), a = i.filter((e) => e.theirs !== void 0), o = t.filter((e) => !e.post && Math.round(r(e)));
	return {
		months: n,
		list: i,
		own: a.reduce((e, t) => e + t.own, 0),
		theirs: a.reduce((e, t) => e + t.theirs, 0),
		rest: {
			names: o.map((e) => e.name),
			total: Math.round(o.reduce((e, t) => e + r(t), 0))
		}
	};
}
var Vr = 8, Hr = .01;
function Ur(e, t, n, r) {
	let i = e.filter((e) => e.value < t * Hr);
	return i.length < 2 ? e : [...e.filter((e) => !i.includes(e)), {
		...i[0],
		id: n,
		name: r,
		value: i.reduce((e, t) => e + t.value, 0),
		parts: i.map(({ name: e, value: t }) => ({
			name: e,
			value: t
		}))
	}];
}
function Wr(e, t, n, r) {
	let i = (e, t) => t.value - e.value, a = n < 640, o = [], s = /* @__PURE__ */ new Map(), c = [], l = (e) => r(`Back: ${e}`, `Terug: ${e}`);
	for (let n of kr(e, r)) {
		let e = J(n.months, t);
		e > 0 ? o.push({
			id: `in:${n.id}`,
			name: n.name,
			value: e,
			tone: "in"
		}) : e < 0 && c.push({
			id: `back:${n.id}`,
			name: l(n.name),
			value: -e,
			tone: "rest"
		});
	}
	let u = [...new Set(e.spending.map((e) => e.group))];
	for (let n of Or(e, r)) {
		let e = J(n.months, t);
		if (e < 0 && o.push({
			id: `back:${n.id}`,
			name: l(n.name),
			value: -e,
			tone: "rest"
		}), e <= 0) continue;
		if (n.id === "loose" || n.id === "moved") {
			c.push({
				id: n.id,
				name: n.name,
				value: e,
				tone: "rest"
			});
			continue;
		}
		let r = u.indexOf(n.group), i = r < Vr ? String(r + 1) : "rest", a = s.get(n.group) || {
			id: `group:${n.group}`,
			name: n.group_name,
			value: 0,
			tone: i,
			rows: []
		};
		a.value += e, a.rows.push({
			id: n.id,
			name: n.name,
			value: e,
			tone: i,
			parent: a.id
		}), s.set(n.group, a);
	}
	let d = (e) => e.reduce((e, t) => e + t.value, 0), f = d(o), p = d([...s.values()]) + d(c), m = Math.max(f, p);
	if (!m) return;
	let h = Ur([...o].sort(i), m, "in:small", r("Other income", "Overige inkomsten"));
	p > f && h.push({
		id: Cr,
		name: r("From what was there", "Uit wat er al stond"),
		value: p - f,
		tone: "rest"
	});
	let g = [...c].sort(i);
	f > p && g.push({
		id: Sr,
		name: r("Left over", "Over"),
		value: f - p,
		tone: "in"
	});
	let _ = [...s.values()].sort(i).map(({ rows: e, ...t }) => ({
		...t,
		parts: e.sort(i).map(({ name: e, value: t }) => ({
			name: e,
			value: t
		}))
	})), ee = [...s.values()].sort(i).flatMap((e) => Ur(e.rows, m, `small:${e.id}`, r(`Other ${e.name.toLowerCase()}`, `Overig ${e.name.toLowerCase()}`)).sort(i)), v = a ? [
		h,
		[{
			id: wr,
			name: r("Together", "Samen"),
			value: m,
			tone: "home"
		}],
		[..._, ...g]
	] : [
		h,
		[{
			id: wr,
			name: r("Together", "Samen"),
			value: m,
			tone: "home"
		}],
		[..._, ...g.map((e) => ({
			...e,
			id: `pass:${e.id}`
		}))],
		[...ee, ...g]
	], te = a ? 32 : 17, y = a ? 4 : 7, ne = (a ? 300 : 380) / m, b = (e) => Math.max(e.value * ne, 2), x = (e) => Math.max(b(e), te), re = Math.ceil(Math.max(...v.map((e) => e.reduce((e, t) => e + x(t), 0) + (e.length - 1) * y))) + 4, ie = a ? 122 : 190, ae = (n - 14 - ie) / (v.length - 1), oe = [];
	v.forEach((e, t) => {
		let n = e.reduce((e, t) => e + x(t), 0), r = e.length > 1 ? Math.min((re - 4 - n) / (e.length - 1), y * 3) : 0, i = (re - n - r * (e.length - 1)) / 2;
		for (let n of e) oe.push({
			id: n.id,
			name: n.name,
			value: n.value,
			column: t,
			x: Math.round(t * ae),
			y: i + (x(n) - b(n)) / 2,
			height: b(n),
			tone: n.tone,
			parts: n.parts,
			pass: n.id.startsWith("pass:")
		}), i += x(n) + r;
	});
	let S = new Map(oe.map((e) => [e.id, e])), se = S.get(wr), ce = [], C = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), T = (e, t, n) => {
		let r = Math.max(n * ne, 1), i = e.y + (C.get(e) || 0), a = t.y + (w.get(t) || 0), o = e.x + (e.pass ? 7 : 14), s = t.x + (t.pass ? 7 : 0), c = (o + s) / 2;
		C.set(e, (C.get(e) || 0) + n * ne), w.set(t, (w.get(t) || 0) + n * ne);
		let l = (e) => e.toFixed(1);
		ce.push({
			from: e,
			to: t,
			value: n,
			path: `M${l(o)},${l(i)}C${l(c)},${l(i)} ${l(c)},${l(a)} ${l(s)},${l(a)}V${l(a + r)}C${l(c)},${l(a + r)} ${l(c)},${l(i + r)} ${l(o)},${l(i + r)}Z`
		});
	};
	for (let e of v[0]) T(S.get(e.id), se, e.value);
	for (let e of v[2]) T(se, S.get(e.id), e.value);
	if (!a) for (let e of v[3]) T(S.get(e.parent || `pass:${e.id}`), S.get(e.id), e.value);
	return {
		nodes: oe,
		streams: ce,
		width: n,
		height: re,
		in: f,
		out: p
	};
}
var Gr = (e) => ({
	T001112: e("Everything together", "Alles samen"),
	CPI010000: e("Groceries", "Voeding"),
	CPI020000: e("Alcohol and tobacco", "Alcohol en tabak"),
	CPI030000: e("Clothing and shoes", "Kleding en schoenen"),
	CPI041000: e("Rent", "Huur"),
	CPI043000: e("Maintenance of the house", "Onderhoud van de woning"),
	CPI044000: e("Water and local charges", "Water en lokale heffingen"),
	CPI045000: e("Electricity and gas", "Stroom en gas"),
	CPI050000: e("Furniture and appliances", "Inrichting en apparaten"),
	CPI060000: e("Health", "Gezondheid"),
	CPI070000: e("Transport", "Vervoer"),
	CPI072000: e("Fuel and car costs", "Brandstof en autokosten"),
	CPI073000: e("Public transport", "Openbaar vervoer"),
	CPI080000: e("Internet and telephone", "Internet en telefoon"),
	CPI090000: e("Recreation and culture", "Recreatie en cultuur"),
	CPI093000: e("Garden and pets", "Tuin en huisdieren"),
	CPI094000: e("Sports and subscriptions", "Sport en abonnementen"),
	CPI098000: e("Package holidays", "Pakketreizen"),
	CPI100000: e("Education", "Onderwijs"),
	CPI111000: e("Eating out", "Uit eten"),
	CPI112000: e("Overnight stays", "Overnachten"),
	CPI121000: e("Insurance", "Verzekeringen"),
	CPI130000: e("Other goods and services", "Overige goederen en diensten"),
	CPI131000: e("Personal care", "Persoonlijke verzorging"),
	CPI133000: e("Child care and support", "Kinderopvang en zorg")
}), Kr = (e) => ({
	housing: e("Housing", "Woning"),
	energy: e("Energy and local charges", "Energie & lokale lasten"),
	insurance: e("Insurance", "Verzekeringen"),
	subscriptions: e("Subscriptions and telecom", "Abonnementen & telecom"),
	education: e("Education", "Onderwijs"),
	transport: e("Transport", "Vervoer"),
	other: e("Other fixed costs", "Overige vaste lasten"),
	clothing: e("Clothing and shoes", "Kleding & schoenen"),
	home: e("Furniture, house and garden", "Inboedel, huis & tuin"),
	health: e("Medical costs not paid back", "Niet-vergoede ziektekosten"),
	leisure: e("Leisure", "Vrijetijdsuitgaven"),
	household: e("Household expenses", "Huishoudelijke uitgaven")
}), qr = "https://persoonlijkbudgetadvies.nibud.nl/", Jr = 31536e6, X = class extends W {
	constructor() {
		super(), this.view = K, this.others = !1, this.year = "", this.period = "", this.month = "", this.picked = "", this.typing = !1, this.kinds = !1, this.width = 0, this.sequence = 0, this.cents = (e, t = !0) => new Intl.NumberFormat(this.language, {
			style: "currency",
			currency: "EUR",
			...t ? { maximumFractionDigits: 0 } : {}
		}).format(Math.round(e) / 100 + 0), this.more = (e) => {
			let t = Math.round(e / 100);
			return `${t > 0 ? "+" : t < 0 ? "−" : ""}${this.cents(Math.abs(e))}`;
		}, this.percent = (e, t = !0) => e === void 0 ? "–" : new Intl.NumberFormat(this.language, {
			style: "percent",
			minimumFractionDigits: +(Math.abs(e) < .1),
			maximumFractionDigits: +(Math.abs(e) < .1),
			signDisplay: t ? "exceptZero" : "auto"
		}).format(e), this.long = (e) => this.day(`${e}-01`, {
			month: "long",
			year: "numeric"
		}), this.name = (e) => this.day(`${e}-01`, { month: "long" }), this.brief = (e) => this.day(`${e}-01`, { month: "short" }).replace(".", ""), this.span = (e) => e.length === 1 ? this.name(e[0]) : `${this.name(e[0])} ${this.s("to", "t/m")} ${this.name(e[e.length - 1])}`, this.short = (e, t) => e.length > t ? `${e.slice(0, t - 1).trimEnd()}…` : e, this.about = ["finance"];
	}
	why(e) {
		return _r(e?.code || "", this.s);
	}
	connectedCallback() {
		super.connectedCallback(), this.sizes = new ResizeObserver(([e]) => {
			let t = Math.floor(e.contentRect.width);
			Math.abs(t - this.width) > 1 && (this.width = t);
		});
	}
	disconnectedCallback() {
		this.sizes?.disconnect(), this.data = void 0, super.disconnectedCallback();
	}
	updated(e) {
		super.updated(e), e.has("view") && e.get("view") !== void 0 && (this.data = void 0, this.year = this.period = this.month = this.picked = "", this.typing = this.kinds = !1, this.load());
		let t = this.renderRoot.querySelector(".streams");
		t && this.sizes?.observe(t);
	}
	async load() {
		let e = ++this.sequence;
		try {
			let t = await this.call("finance_analysis", { view: this.view });
			e === this.sequence && (this.data = t, this.problem = "");
		} catch (t) {
			e === this.sequence && (this.data = void 0, this.problem = this.why(t));
		}
	}
	async change(e, t) {
		this.busy = !0, this.problem = "";
		try {
			return await this.call(e, t), await this.load(), !0;
		} catch (e) {
			return this.problem = this.why(e), !1;
		} finally {
			this.busy = !1;
		}
	}
	get together() {
		return this.view === K;
	}
	render() {
		let e = this.data;
		if (!e) return this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
		if (!e.ready || !e.first) return E`<section class="card center"><ha-icon icon="mdi:chart-timeline-variant"></ha-icon><h3>${this.s("Nothing to compare yet", "Nog niets te vergelijken")}</h3><p class="muted">${this.s("As soon as there are transactions, this page shows where the money goes.", "Zodra er transacties zijn, laat deze pagina zien waar het geld heen gaat.")}</p></section>`;
		let t = Fr(e), n = t.includes(this.year) ? this.year : Ir(e), r = Or(e, this.s);
		return E`${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}
      <div class="row"><div class="switch" role="group" aria-label=${this.s("Year", "Jaar")}>${t.slice(0, 6).map((e) => E`<button class=${e === n ? "active" : ""} aria-pressed=${e === n} @click=${() => {
			this.year = e, this.period = this.month = this.picked = "";
		}}>${e}</button>`)}</div></div>
      ${this.summary(e, r, n)}${this.flow(e, n)}${this.byMonth(e, r, n)}${this.byYear(e, r, n)}${this.longer(e, r)}${e.nibud ? this.nibud(e, r) : O}${this.sorting(e, r)}
      <p class="muted small">${this.source(e)}</p>`;
	}
	source(e) {
		let t = Mr(e.prices), n = e.accounts.filter((t) => t.first > q(e.first.slice(0, 7), 1));
		return E`${t ? E`${this.s(`Prices: CBS, consumer price index (2025 = 100), known up to ${this.long(t)}.`, `Prijzen: CBS, consumentenprijsindex (2025 = 100), bekend t/m ${this.long(t)}.`)} ` : e.prices.failed ? E`${this.s("The prices of CBS could not be read. It is tried again later.", "De prijzen van het CBS konden niet worden opgehaald. Later wordt het opnieuw geprobeerd.")} ` : E`${this.s("The prices of CBS are being read.", "De prijzen van het CBS worden opgehaald.")} `}
      ${n.map((e) => this.s(`${e.name} only counts from ${this.day(e.first, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}. `, `${e.name} telt pas mee vanaf ${this.day(e.first, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}. `))}`;
	}
	summary(e, t, n) {
		let r = Ar(e, Tr(`${n}-01`, `${n}-12`).filter((t) => t <= e.today.slice(0, 7))), { now: i, before: a } = Lr(e, n), o = Ar(e, a), s = Ar(e, i), c = Pr(t, e.prices, i, a), l = (e, t) => i.length ? E`<small class="muted">${this.percent(Dr(e, t))} ${this.s("than in", "t.o.v.")} ${Number(n) - 1}</small>` : O;
		return E`<section class="card"><h3>${this.s(`The year ${n}`, `Het jaar ${n}`)}</h3>
      <dl class="tiles"><div><dt>${this.s("In", "Erin")}</dt><dd>${this.cents(r.in)}</dd>${l(s.in, o.in)}</div><div><dt>${this.s("Out", "Eruit")}</dt><dd>${this.cents(r.out)}</dd>${l(s.out, o.out)}</div>
        <div><dt>${r.left < 0 ? this.s("Short", "Tekort") : this.s("Left over", "Over")}</dt><dd class=${r.left < 0 ? "minus" : "plus"}>${this.cents(Math.abs(r.left))}</dd><small class="muted">${r.in > 0 ? this.s(`${this.percent(r.left / r.in, !1)} of what came in`, `${this.percent(r.left / r.in, !1)} van wat erin kwam`) : O}</small></div>
        ${c.known && c.own !== void 0 ? E`<div><dt>${this.s("Your own inflation", this.together ? "Jullie eigen inflatie" : "Je eigen inflatie")}</dt><dd>${this.percent(c.own, !1)}</dd><small class="muted">${this.s(`Netherlands: ${this.percent(c.general, !1)}`, `Nederland: ${this.percent(c.general, !1)}`)}</small></div>` : O}</dl>
      ${i.length ? E`<p>${this.story(c, n, i)}</p>` : Er(e).some((e) => e.startsWith(String(Number(n) - 1))) ? E`<p class="muted small">${this.s(`There is no whole month of ${n} to compare yet.`, `Van ${n} is er nog geen hele maand om te vergelijken.`)}</p>` : E`<p class="muted small">${this.s(`There is nothing of ${Number(n) - 1} to compare with. Transactions from before can be added in Actual, with a file from your bank.`, `Van ${Number(n) - 1} is er niets om mee te vergelijken. Oudere transacties kun je in Actual toevoegen, met een bestand van je bank.`)}</p>`}</section>`;
	}
	story(e, t, n) {
		let r = String(Number(t) - 1), i = e.now - e.before, a = e.expected - e.before, o = e.now - e.expected, s = this.span(n), c = (e) => this.cents(Math.abs(e)), l = Math.abs(i) < Math.max(e.before * .005, 100) ? this.s(`From ${s} as much went out as in ${r}.`, `Van ${s} ging er net zoveel uit als in ${r}.`) : i > 0 ? this.s(`From ${s} ${c(i)} more went out than in ${r}.`, `Van ${s} ging er ${c(i)} meer uit dan in ${r}.`) : this.s(`From ${s} ${c(i)} less went out than in ${r}.`, `Van ${s} ging er ${c(i)} minder uit dan in ${r}.`);
		return e.known ? `${l} ${a >= 0 ? this.s(`Because of higher prices alone it would have been ${c(a)} more.`, `Alleen door hogere prijzen was het ${c(a)} meer geweest.`) : this.s(`Because of lower prices alone it would have been ${c(a)} less.`, `Alleen door lagere prijzen was het ${c(a)} minder geweest.`)} ${o > 0 ? this.s(`So you really used ${c(o)} more.`, `${this.together ? "Jullie hebben" : "Je hebt"} dus echt ${c(o)} meer besteed.`) : this.s(`So you really used ${c(o)} less.`, `${this.together ? "Jullie hebben" : "Je hebt"} dus echt ${c(o)} minder besteed.`)}` : l;
	}
	flow(e, t) {
		let n = Tr(`${t}-01`, `${t}-12`).filter((t) => t >= e.first.slice(0, 7) && t <= e.today.slice(0, 7)), r = this.period ? [this.period] : n, i = this.width > 0 ? Wr(e, r, this.width, this.s) : void 0, a = i?.nodes.find((e) => e.id === this.picked && !e.pass), o = (e) => e === "in" ? "var(--green)" : e === "home" ? "color-mix(in srgb,var(--text) 62%,var(--surface))" : e === "rest" ? "var(--muted)" : `var(--cat-${e})`, s = (e) => `${e.name}: ${this.cents(e.value)}`, c = (e) => {
			this.picked = this.picked === e.id ? "" : e.id;
		};
		return E`<section class="card"><div class="head"><h3>${this.s("Where the money flows", "Waar het geld stroomt")}</h3><select class="auto" aria-label=${this.s("Period", "Periode")} @change=${(e) => {
			this.period = e.target.value;
		}}><option value="" .selected=${P(!this.period)}>${this.s(`All of ${t}`, `Heel ${t}`)}</option>${n.map((e) => E`<option value=${e} .selected=${P(e === this.period)}>${this.name(e)}</option>`)}</select></div>
      <div class="streams">${i ? be`<svg viewBox="0 0 ${i.width} ${i.height}" width=${i.width} height=${i.height} role="group" aria-label=${this.s("What came in on the left, where it went on the right", "Links wat erin kwam, rechts waar het heen ging")}>
        <defs>${i.streams.map((e, t) => be`<linearGradient id="g${t}" gradientUnits="userSpaceOnUse" x1=${e.from.x + 14} x2=${e.to.x}><stop offset="0" style="stop-color:${o(e.from.tone)}"></stop><stop offset="1" style="stop-color:${o(e.to.tone)}"></stop></linearGradient>`)}</defs>
        ${i.streams.map((e, t) => be`<path d=${e.path} fill="url(#g${t})" class=${a && e.from !== a && e.to !== a ? "off" : ""}><title>${e.from.id === "the home" ? s(e.to) : s(e.from.column ? e.to : e.from)}</title></path>`)}
        ${i.nodes.filter((e) => !e.pass).map((e) => be`<g class="node" role="button" tabindex="0" aria-pressed=${e === a} aria-label=${s(e)} @click=${() => c(e)} @keydown=${(t) => {
			(t.key === "Enter" || t.key === " ") && (t.preventDefault(), c(e));
		}}><title>${s(e)}</title>
          <rect class="touch" x=${e.x - 4} y=${e.y + e.height / 2 - Math.max(e.height, 22) / 2} width="120" height=${Math.max(e.height, 22)}></rect><rect x=${e.x} y=${e.y} width="14" height=${e.height} rx=${Math.min(3, e.height / 2)} style="fill:${o(e.tone)}"></rect>
          ${i.width >= 640 ? be`<text x=${e.x + 20} y=${e.y + e.height / 2} dy="0.35em">${this.short(e.name, 22)}<tspan dx="6">${this.cents(e.value)}</tspan></text>` : e.column === 1 ? O : be`<text x=${e.x + 20} y=${e.y + e.height / 2 - 2}>${this.short(e.name, e.column ? 17 : 11)}<tspan x=${e.x + 20} dy="14">${this.cents(e.value)}</tspan></text>`}</g>`)}</svg>` : this.width ? E`<p class="muted">${this.s("Nothing came in or went out here.", "Hier kwam niets in en ging niets uit.")}</p>` : O}</div>
      ${a && i ? E`<div class="detail" role="status"><b>${a.name}: ${this.cents(a.value, !1)}</b><span class="muted">${this.s(`${this.percent(a.value / Math.max(i.in, i.out), !1)} of everything`, `${this.percent(a.value / Math.max(i.in, i.out), !1)} van het geheel`)}${r.length > 1 ? this.s(`, ${this.cents(a.value / r.length)} per month`, `, ${this.cents(a.value / r.length)} per maand`) : O}</span>${a.parts && a.parts.length > 1 ? E`<ul>${a.parts.map((e) => E`<li><span>${e.name}</span><b>${this.cents(e.value)}</b></li>`)}</ul>` : O}</div>` : E`<p class="muted small">${this.s("Tap a name for more.", "Tik op een naam voor meer.")}</p>`}</section>`;
	}
	byMonth(e, t, n) {
		let r = e.today.slice(0, 7), i = Tr(`${n}-01`, `${n}-12`), a = i.filter((t) => t >= e.first.slice(0, 7) && t <= r), o = Er(e), s = (t) => t >= e.first.slice(0, 7), c = (t) => Ar(e, [t]).out, l = Math.max(...i.flatMap((e) => [a.includes(e) ? c(e) : 0, s(Y(e)) ? c(Y(e)) : 0]), 1), u = a.includes(this.month) ? this.month : a.filter((e) => o.includes(e)).pop() || a[a.length - 1], d = a.some((e) => s(Y(e))), f = (e) => `height:${Math.max(e / l * 100, 0)}%`;
		return E`<section class="card"><div class="head"><h3>${this.s("Month by month", "Maand op maand")}</h3>${d ? E`<p class="legend small"><i class="was"></i>${Number(n) - 1}<i class="is"></i>${n}</p>` : O}</div>
      <div class="bars" role="group" aria-label=${this.s("What went out per month. Choose one.", "Wat er per maand uitging. Kies er een.")}>${i.map((e) => {
			let t = a.includes(e), n = s(Y(e)), r = `${this.long(e)}: ${t ? this.cents(c(e)) : "–"}${n ? `, ${this.long(Y(e))}: ${this.cents(c(Y(e)))}` : ""}`;
			return E`<button class=${e === u ? "active" : ""} aria-pressed=${e === u} ?disabled=${!t} title=${r} aria-label=${r} @click=${() => {
				this.month = e;
			}}><span class="pair">${d ? E`<i class="was" style=${n ? f(c(Y(e))) : "height:0"}></i>` : O}<i class="is" style=${t ? f(c(e)) : "height:0"}></i></span><small>${this.brief(e)}</small></button>`;
		})}</div>
      ${u ? this.oneMonth(e, t, u, o) : O}
      <details><summary>${this.s("All months in a table", "Alle maanden in een tabel")}</summary><div class="scroll"><table><thead><tr><th scope="col">${this.s("Month", "Maand")}</th><th scope="col">${this.s("In", "Erin")}</th><th scope="col">${this.s("Out", "Eruit")}</th><th scope="col">${this.s("Left over", "Over")}</th><th scope="col">${this.s("Month before", "Maand ervoor")}</th><th scope="col">${this.s("Year before", "Jaar ervoor")}</th><th scope="col">${this.s("Without inflation", "Zonder inflatie")}</th></tr></thead>
        <tbody>${a.map((n) => {
			let r = Ar(e, [n]), i = o.includes(n), a = o.includes(q(n, -1)), s = o.includes(Y(n)), l = Pr(t, e.prices, [n], [Y(n)]);
			return E`<tr><th scope="row">${this.name(n)}${i ? O : E` <small class="muted">${this.s("not whole", "niet heel")}</small>`}</th><td>${this.cents(r.in)}</td><td>${this.cents(r.out)}</td><td class=${r.left < 0 ? "minus" : ""}>${this.cents(r.left)}</td><td>${i && a ? this.percent(Dr(r.out, c(q(n, -1)))) : "–"}</td><td>${i && s ? this.percent(Dr(l.now, l.before)) : "–"}</td><td>${i && s && l.known ? this.percent(Dr(l.now, l.expected)) : "–"}</td></tr>`;
		})}</tbody></table></div></details></section>`;
	}
	oneMonth(e, t, n, r) {
		let i = (i, a) => {
			if (!r.includes(n) || !r.includes(a)) return O;
			let o = Pr(t, e.prices, [n], [a]), s = o.now - o.before, c = a === Y(n), l = o.now - o.expected, u = [...o.rows].sort((e, t) => Math.abs(t.now - t.before) - Math.abs(e.now - e.before)).filter((e) => Math.abs(e.now - e.before) >= 100).slice(0, 4);
			return E`<div class="against"><p class="muted small">${i}</p><p><b class="big">${this.more(s)}</b> ${this.percent(Dr(o.now, o.before))}</p>${c && o.known ? E`<p class="small">${this.s(`Prices: ${this.more(o.expected - o.before)}. Really ${l >= 0 ? "more" : "less"}: ${this.cents(Math.abs(l))}.`, `Door prijzen: ${this.more(o.expected - o.before)}. Echt ${l >= 0 ? "meer" : "minder"}: ${this.cents(Math.abs(l))}.`)}</p>` : O}
        ${u.length ? E`<ul>${u.map((e) => E`<li><span>${e.name}</span><b>${this.more(e.now - e.before)}</b></li>`)}</ul>` : E`<p class="small muted">${this.s("Nothing stands out.", "Er springt niets uit.")}</p>`}</div>`;
		}, a = Ar(e, [n]), o = [i(this.s(`Next to ${this.long(q(n, -1))}`, `Naast ${this.long(q(n, -1))}`), q(n, -1)), i(this.s(`Next to ${this.long(Y(n))}`, `Naast ${this.long(Y(n))}`), Y(n))].filter((e) => e !== O);
		return E`<div class="chosen" aria-live="polite"><h4>${this.long(n)}</h4><p>${this.s(`${this.cents(a.in)} came in and ${this.cents(a.out)} went out.`, `Er kwam ${this.cents(a.in)} in en er ging ${this.cents(a.out)} uit.`)}${r.includes(n) ? O : this.s(" This month is not whole, so it is not compared.", " Deze maand is niet heel, dus die wordt niet vergeleken.")}</p>${o.length ? E`<div class="two">${o}</div>` : O}</div>`;
	}
	byYear(e, t, n) {
		let { now: r, before: i } = Lr(e, n);
		if (!r.length) return O;
		let a = Pr(t, e.prices, r, i), o = Number(n) - 1, s = /* @__PURE__ */ new Map();
		for (let e of a.rows) s.set(e.group, [...s.get(e.group) || [], e]);
		let c = (e) => E`<td class="wide-only">${this.cents(e.before)}</td><td>${this.cents(e.now)}</td><td><b>${this.more(e.now - e.before)}</b><small class="muted">${this.percent(Dr(e.now, e.before))}</small></td>${a.known ? E`<td class="wide-only">${this.percent(e.rate)}</td><td>${e.expected === void 0 ? "–" : this.more(e.now - e.expected)}</td>` : O}`;
		return E`<section class="card"><h3>${this.s(`${n} next to ${o}`, `${n} naast ${o}`)}</h3><p class="muted small">${this.s(`Both from ${this.span(r)}.`, `Allebei van ${this.span(r)}.`)}${a.known ? this.s(" “Really” is the difference without what prices did, per kind of spending.", " “Echt” is het verschil zonder wat de prijzen deden, per soort uitgave.") : O}</p>
      <div class="scroll"><table><thead><tr><th scope="col"></th><th scope="col" class="wide-only">${o}</th><th scope="col">${n}</th><th scope="col">${this.s("Difference", "Verschil")}</th>${a.known ? E`<th scope="col" class="wide-only">${this.s("Prices", "Prijzen")}</th><th scope="col">${this.s("Really", "Echt")}</th>` : O}</tr></thead>
        ${[...s].sort(([, e], [, t]) => t.reduce((e, t) => e + t.now, 0) - e.reduce((e, t) => e + t.now, 0)).map(([e, t]) => E`<tbody>${e ? E`<tr class="group"><th scope="rowgroup" colspan=${a.known ? 6 : 4}>${e}</th></tr>` : O}${t.sort((e, t) => t.now - e.now).map((e) => E`<tr><th scope="row">${e.name}</th>${c(e)}</tr>`)}</tbody>`)}
        <tfoot><tr><th scope="row">${this.s("Together", "Samen")}</th>${c({
			now: a.now,
			before: a.before,
			expected: a.known ? a.expected : void 0,
			rate: a.before ? a.expected / a.before - 1 : void 0
		})}</tr></tfoot></table></div>
      ${a.known && a.rows.some((e) => e.expected === void 0) ? E`<p class="muted small">${this.s("A – means that CBS has no prices for it, like a mortgage. In the total it counts as if the price stayed the same.", "Een – betekent dat het CBS er geen prijzen van heeft, zoals bij een hypotheek. In het totaal telt die mee alsof de prijs gelijk bleef.")}</p>` : O}</section>`;
	}
	longer(e, t) {
		let n = Rr(e, t), r = Mr(e.prices);
		return n.length < 2 ? O : E`<section class="card"><h3>${this.s("All years", "Alle jaren")}</h3><p class="muted small">${this.s("Per month on average, so a year that is not whole can be compared too.", "Gemiddeld per maand, zodat ook een jaar dat niet heel is te vergelijken is.")}</p>
      <div class="scroll"><table><thead><tr><th scope="col"></th><th scope="col">${this.s("In", "Erin")}</th><th scope="col">${this.s("Out", "Eruit")}</th><th scope="col">${this.s("Left over", "Over")}</th><th scope="col" class="wide-only">${this.s("Kept", "Bewaard")}</th>${r ? E`<th scope="col">${this.s(`Out, in prices of ${this.brief(r)} ${r.slice(0, 4)}`, `Eruit, in prijzen van ${this.brief(r)} ${r.slice(0, 4)}`)}</th>` : O}</tr></thead>
        <tbody>${n.map((e) => E`<tr><th scope="row">${e.year}${e.count < 12 ? E` <small class="muted">${e.count} ${e.count === 1 ? this.s("month", "maand") : this.s("months", "maanden")}</small>` : O}</th><td>${this.cents(e.in)}</td><td>${this.cents(e.out)}</td><td class=${e.left < 0 ? "minus" : ""}>${this.cents(e.left)}</td><td class="wide-only">${this.percent(e.kept, !1)}</td>${r ? E`<td>${e.real === void 0 ? "–" : this.cents(e.real)}</td>` : O}</tr>`)}</tbody></table></div></section>`;
	}
	nibud(e, t) {
		let n = Br(e, t), r = Kr(this.s), i = n.list.some((e) => e.theirs !== void 0), a = e.nibud.saved, o = a && Date.now() - new Date(a).getTime() > Jr, s = Math.max(...n.list.flatMap((e) => e.theirs === void 0 ? [] : [e.own, e.theirs]), 1), c = this.typing;
		return E`<section class="card"><div class="head"><h3>${this.s("Next to a household like yours", "Naast een huishouden zoals jullie")}</h3>${e.edit && i && !c ? E`<button class="text" @click=${() => {
			this.typing = !0;
		}}>${this.s("Change", "Wijzigen")}</button>` : O}</div>
      ${c ? this.nibudForm(e) : i ? E`<p class="muted small">${n.months.length ? this.s(`Per month, on average over ${n.months.length} whole months up to ${this.long(n.months[n.months.length - 1])}.`, `Per maand, gemiddeld over ${n.months.length} hele ${n.months.length === 1 ? "maand" : "maanden"} t/m ${this.long(n.months[n.months.length - 1])}.`) : this.s("There is no whole month yet.", "Er is nog geen hele maand.")} ${this.s(`Nibud, filled in on ${this.day(a, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}.`, `Nibud, ingevuld op ${this.day(a, {
			day: "numeric",
			month: "long",
			year: "numeric"
		})}.`)}</p>
          ${o ? E`<p class="note small">${this.s("These amounts are more than a year old. Do the advice again for new ones.", "Deze bedragen zijn meer dan een jaar oud. Doe het advies opnieuw voor nieuwe.")}</p>` : O}
          <ul class="posts"><li class="names muted small" aria-hidden="true"><span></span><span class="diff">${this.s("You", "Jullie")}</span><span class="diff">Nibud</span><span class="diff">${this.s("Difference", "Verschil")}</span></li>${n.list.filter((e) => e.own || e.theirs !== void 0).map((e) => {
			let t = e.theirs !== void 0 && e.own > e.theirs;
			return E`<li title=${e.names.join(", ")}><span class="name">${r[e.post]}<small class="muted">${e.names.join(", ")}</small></span><b>${this.cents(e.own)}</b><span class="theirs muted">${e.theirs === void 0 ? this.s("no amount", "geen bedrag") : this.cents(e.theirs)}</span><span class="diff">${e.theirs === void 0 ? "" : this.more(e.own - e.theirs)}</span>${e.theirs === void 0 ? O : E`<span class="track"><i class=${t ? "over" : ""} style=${`width:${Math.max(e.own, 0) / s * 100}%`}></i><em style=${`left:${e.theirs / s * 100}%`}></em></span>`}</li>`;
		})}
            <li class="all"><span class="name">${this.s("Together", "Samen")}<small class="muted">${this.s("only what has an amount of Nibud", "alleen waar een bedrag van het Nibud bij staat")}</small></span><b>${this.cents(n.own)}</b><span class="theirs muted">${this.cents(n.theirs)}</span><span class="diff">${this.more(n.own - n.theirs)}</span></li></ul>
          <p class="legend small muted"><em></em>${this.s("The line is the household like yours.", "Het streepje is het huishouden zoals jullie.")}</p>
          ${n.rest.total ? E`<p class="muted small">${this.s(`Not counted: ${n.rest.names.join(", ")} (${this.cents(n.rest.total)} per month).`, `Niet meegeteld: ${n.rest.names.join(", ")} (${this.cents(n.rest.total)} per maand).`)}</p>` : O}
          ${this.others ? E`<p class="muted small">${this.s("Nibud looks at the whole household. What you pay from your own accounts is not in your amounts here.", "Het Nibud kijkt naar het hele huishouden. Wat jullie van eigen rekeningen betalen, zit hier niet in jullie bedragen.")}</p>` : O}` : E`<p>${this.s("Nibud tells what a household like yours spends on average: with your family, house, and income. Its advice is free and needs no account.", "Het Nibud vertelt wat een huishouden zoals jullie gemiddeld uitgeeft: met jullie gezin, woning en inkomen. Het advies is gratis en vraagt geen account.")}</p>${e.edit ? E`<div class="row"><button class="primary" @click=${() => {
			this.typing = !0;
		}}>${this.s("Fill in the amounts", "Bedragen invullen")}</button></div>` : E`<p class="muted small">${this.s("A parent can fill in the amounts.", "Een ouder kan de bedragen invullen.")}</p>`}`}</section>`;
	}
	nibudForm(e) {
		let t = Kr(this.s);
		return E`<ol class="steps"><li>${this.s("Open the advice of Nibud and fill in the first steps: your family, house and income.", "Open het advies van het Nibud en vul de eerste stappen in: jullie gezin, woning en inkomen.")} <a href=${qr} target="_blank" rel="noreferrer">${this.s("To the advice", "Naar het advies")}</a></li><li>${this.s("At “Je uitgaven” there is an amount behind every heading, under “Vergelijkbaar huishouden”. Copy those here. You do not have to fill in your own expenses.", "Bij “Je uitgaven” staat achter elke post een bedrag, onder “Vergelijkbaar huishouden”. Neem die hier over. Je eigen uitgaven hoef je daar niet in te vullen.")}</li><li>${this.s("Leave a heading without an amount empty, like Housing.", "Laat een post zonder bedrag leeg, zoals Woning.")}</li></ol>
      <form @submit=${(e) => void this.saveNibud(e)}><div class="fields">${zr.map((n) => E`<label>${t[n]}<input name=${n} inputmode="decimal" maxlength="12" .value=${e.nibud.amounts[n] === void 0 ? "" : fr(e.nibud.amounts[n], this.language)} placeholder="–"></label>`)}</div>
        <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => {
			this.typing = !1, this.problem = "";
		}}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
	}
	async saveNibud(e) {
		e.preventDefault();
		let t = new FormData(e.currentTarget), n = {};
		for (let e of zr) {
			let r = String(t.get(e) || "").trim();
			if (!r) continue;
			let i = dr(r);
			if (i === void 0 || i < 0) {
				this.problem = this.s(`${Kr(this.s)[e]}: that is not an amount.`, `${Kr(this.s)[e]}: dat is geen bedrag.`);
				return;
			}
			n[e] = i;
		}
		await this.change("finance_nibud", { amounts: n }) && (this.typing = !1);
	}
	sorting(e, t) {
		let n = t.filter((t) => e.spending.some((e) => e.id === t.id)).sort((e, t) => e.group_name.localeCompare(t.group_name) || e.name.localeCompare(t.name));
		if (!e.edit || !n.length) return O;
		let r = Object.entries(Gr(this.s)), i = Object.entries(Kr(this.s)), a = this.s("None", "Geen"), o = (e, t, n, r) => E`<select aria-label=${`${e.name}: ${n}`} ?disabled=${this.busy} @change=${(n) => {
			let r = n.target.value;
			this.change("finance_kind", {
				view: this.view,
				category_id: e.id,
				[t]: r || null
			});
		}}><option value="" .selected=${P(!e[t])}>${a}</option>${r.map(([n, r]) => E`<option value=${n} .selected=${P(e[t] === n)}>${r}</option>`)}</select>`;
		return E`<section class="card"><div class="head"><h3>${this.s("What belongs to what", "Wat hoort waarbij")}</h3><button class="text" aria-expanded=${this.kinds} @click=${() => {
			this.kinds = !this.kinds;
		}}>${this.kinds ? this.s("Close", "Sluiten") : this.s("Look", "Bekijken")}</button></div>
      <p class="muted small">${e.nibud ? this.s("Every category follows the prices of a kind of spending, and counts under a heading of Nibud. That is guessed from the name; change it when it is not right.", "Elke categorie volgt de prijzen van een soort uitgave en telt mee bij een post van het Nibud. Dat is geraden uit de naam; pas het aan als het niet klopt.") : this.s("Every category follows the prices of a kind of spending. That is guessed from the name; change it when it is not right.", "Elke categorie volgt de prijzen van een soort uitgave. Dat is geraden uit de naam; pas het aan als het niet klopt.")}</p>
      ${this.kinds ? E`<ul class="kinds ${e.nibud ? "" : "one"}"><li class="top muted small"><span></span><span>${this.s("Prices", "Prijzen")}</span>${e.nibud ? E`<span>Nibud</span>` : O}</li>${n.map((t) => E`<li><span>${t.name}<small class="muted">${t.group_name}</small></span>${o(t, "price", this.s("prices", "prijzen"), r)}${e.nibud ? o(t, "post", "Nibud", i) : O}</li>`)}</ul>` : O}</section>`;
	}
	static {
		this.styles = [W.shared, o`
    :host { display:grid; grid-template-columns:minmax(0,1fr); gap:16px; } .card { display:grid; grid-template-columns:minmax(0,1fr); align-content:start; gap:14px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center>ha-icon { --mdc-icon-size:40px; color:var(--orange); }
    .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .auto { width:auto; max-width:60%; } .switch { display:flex; gap:4px; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); scrollbar-width:none; } .switch button { flex:none; border:0; background:transparent; color:var(--muted); } .switch .active { background:var(--orange-soft); color:var(--orange); }
    .tiles { display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:16px; } .tiles div { display:grid; align-content:start; gap:2px; } .tiles dt { font-size:13px; color:var(--muted); } .tiles dd { font-size:24px; font-weight:700; letter-spacing:-.4px; } small { font-size:12.5px; } .plus { color:var(--green); } .minus { color:var(--error-color,#bb342f); } dd,b,td { font-variant-numeric:tabular-nums; }
    .streams { min-width:0; min-height:60px; overflow:hidden; } svg { display:block; max-width:100%; } path { opacity:.42; transition:opacity .15s; } path:hover { opacity:.65; } path.off { opacity:.12; } .node { cursor:pointer; outline:none; } .node text { fill:var(--text); font:600 12.5px inherit; font-size:12.5px; font-weight:600; } .node tspan { fill:var(--muted); font-weight:500; } .node .touch { fill:transparent; } .node:hover text,.node:focus-visible text { text-decoration:underline; } .node:focus-visible rect:not(.touch) { stroke:var(--text); stroke-width:2px; }
    .detail { display:flex; flex-wrap:wrap; gap:4px 12px; padding:12px 16px; border-radius:16px; background:var(--soft); font-size:14px; } .detail ul { flex:1 1 100%; } ul li { display:flex; justify-content:space-between; gap:14px; padding:4px 0; } li span { min-width:0; overflow-wrap:anywhere; } .detail ul { columns:2 240px; column-gap:32px; } .detail li { break-inside:avoid; }
    .legend { display:flex; align-items:center; gap:7px; } .legend i { width:10px; height:10px; border-radius:3px; } .legend i+i,.legend .is { margin-left:8px; } .legend em { width:2px; height:13px; background:var(--text); } i.is { background:var(--orange); } i.was { background:color-mix(in srgb,var(--muted) 45%,var(--surface)); }
    .bars { display:flex; align-items:stretch; gap:3px; height:170px; } .bars button { flex:1 1 0; min-width:0; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .bars button:disabled { opacity:1; } .pair { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:2px; width:min(78%,40px); min-height:0; } .pair i { flex:1; border-radius:4px 4px 0 0; } .bars .active { background:var(--soft); } .bars small { font-size:11px; color:var(--muted); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover:not(:disabled) { background:var(--soft); }
    .chosen { display:grid; gap:8px; } h4::first-letter,tbody th::first-letter { text-transform:uppercase; } .two { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr)); gap:12px; } .against { display:grid; align-content:start; gap:4px; padding:14px 16px; border-radius:16px; background:var(--soft); font-size:14px; } .big { font-size:20px; letter-spacing:-.3px; } .against ul { margin-top:4px; border-top:1px solid var(--line); padding-top:4px; }
    details summary { display:flex; align-items:center; min-height:44px; cursor:pointer; font-weight:600; color:var(--muted); border-radius:10px; } .scroll { overflow-x:auto; } table { width:100%; border-collapse:collapse; } th,td { padding:9px 0 9px 14px; text-align:right; white-space:nowrap; font-size:14px; } th:first-child { padding-left:0; text-align:left; white-space:normal; } thead th { font-size:12.5px; font-weight:600; color:var(--muted); white-space:normal; vertical-align:bottom; } tbody tr,tfoot tr { border-top:1px solid var(--line); } tbody th { font-weight:500; } tfoot { font-weight:700; } td small { display:block; font-weight:400; } .group th { padding-top:16px; font-size:12.5px; font-weight:700; color:var(--muted); } .group+tr { border-top:0; }
    .posts li { display:grid; grid-template-columns:minmax(0,1fr) 90px 90px 90px; align-items:center; gap:4px 12px; padding:9px 0; border-top:1px solid var(--line); } .posts b,.theirs,.diff { text-align:right; font-variant-numeric:tabular-nums; } .posts .name { font-weight:600; } .posts .name small { display:block; font-weight:400; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .track { position:relative; grid-column:1 / -1; height:7px; border-radius:4px; background:color-mix(in srgb,var(--line) 60%,transparent); } .track i { display:block; height:100%; max-width:100%; border-radius:4px; background:var(--green); } .track .over { background:var(--orange); } .track em { position:absolute; top:-3px; bottom:-3px; width:2px; margin-left:-1px; background:var(--text); } .all { font-weight:700; } .posts .names { padding:0; border:0; } .posts .names+li { border-top:0; }
    .note { padding:10px 14px; border:1px solid var(--orange); border-radius:12px; } .steps { display:grid; gap:8px; padding-left:20px; } a { color:var(--orange); font-weight:650; } form { display:grid; gap:14px; } .fields { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:12px; } label { display:grid; align-content:space-between; gap:5px; font-size:13px; font-weight:600; }
    .kinds li { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr); align-items:center; gap:10px; border-top:1px solid var(--line); padding:7px 0; } .kinds.one li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds li.top { border:0; padding:0; } .kinds small { display:block; } select { text-overflow:ellipsis; }
    @media (max-width: 640px) { .card { padding:16px; } .wide-only { display:none; } th,td { padding-left:10px; font-size:13.5px; } .tiles { grid-template-columns:repeat(2,minmax(0,1fr)); } .tiles dd { font-size:20px; } .posts li { grid-template-columns:minmax(0,1fr) 56px 56px 60px; gap:4px 6px; font-size:13px; } .kinds li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds li>span:first-child { grid-column:1 / -1; } .kinds li.top { display:none; } .kinds.one li { grid-template-columns:minmax(0,1fr) minmax(0,1fr); } .kinds.one li>span:first-child { grid-column:auto; } }
  `];
	}
};
H([M()], X.prototype, "view", void 0), H([M({ type: Boolean })], X.prototype, "others", void 0), H([N()], X.prototype, "data", void 0), H([N()], X.prototype, "year", void 0), H([N()], X.prototype, "period", void 0), H([N()], X.prototype, "month", void 0), H([N()], X.prototype, "picked", void 0), H([N()], X.prototype, "typing", void 0), H([N()], X.prototype, "kinds", void 0), H([N()], X.prototype, "width", void 0), customElements.get("family-organizer-analysis") || customElements.define("family-organizer-analysis", X);
//#endregion
//#region src/finance-page.ts
var Yr = 100, Xr = 3e5, Zr = class extends W {
	why(e) {
		let { code: t, message: n } = e || {};
		return _r(t || "", this.s, t === "finance_wait" ? n : "");
	}
	async setCode(e, t) {
		this.busy = !0, this.problem = "";
		try {
			return await this.call("finance_code", {
				which: e,
				code: t
			}), this.setting = void 0, !0;
		} catch (e) {
			return this.problem = this.why(e), !1;
		} finally {
			await this.load(), this.busy = !1;
		}
	}
	async submitCode(e, t) {
		e.preventDefault();
		let n = e.currentTarget, r = new FormData(n), i = String(r.get("code") || "");
		if (i.length < 4) {
			this.problem = this.s("Use at least four characters.", "Gebruik minstens vier tekens.");
			return;
		}
		if (i !== r.get("again")) {
			this.problem = this.s("The two codes are not the same.", "De twee codes zijn niet hetzelfde.");
			return;
		}
		await this.setCode(t, i) && n.reset();
	}
	codeForm(e) {
		return E`<form class="ask" @submit=${(t) => void this.submitCode(t, e)}>
      <label>${this.s("New PIN or password", "Nieuwe pincode of wachtwoord")}<input name="code" type="password" autocomplete="new-password" minlength="4" maxlength="64" required></label>
      <label>${this.s("Once more", "Nog een keer")}<input name="again" type="password" autocomplete="new-password" maxlength="64" required></label>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => {
			this.setting = void 0, this.problem = "";
		}}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
	}
};
H([N()], Zr.prototype, "setting", void 0);
var Z = class extends Zr {
	constructor() {
		super(), this.lists = [], this.canAdd = !1, this.start = "overview", this.analysis = !1, this.tab = "overview", this.view = K, this.month = "", this.filters = {
			month: "",
			search: "",
			account: "",
			category: ""
		}, this.loose = [], this.count = 0, this.total = 0, this.shown = Yr, this.receipts = {}, this.dividing = "", this.year = "", this.managing = !1, this.told = "", this.wait = 0, this.sequence = 0, this.touched = Date.now(), this.idle = 0, this.touch = () => {
			this.touched = Date.now();
		}, this.look = () => {
			this.coded && !this.data?.locked && Date.now() - this.touched > Xr && this.lock();
		}, this.cents = (e, t = !1) => new Intl.NumberFormat(this.language, {
			style: "currency",
			currency: "EUR",
			...t ? { maximumFractionDigits: 0 } : {}
		}).format(e / 100), this.long = (e) => this.day(`${e}-01`, {
			month: "long",
			year: "numeric"
		}), this.settings = () => this.dispatchEvent(new CustomEvent("settings")), this.about = ["finance", "purchases"];
	}
	get coded() {
		let e = this.data?.access;
		return !!e && (e.page_code && !e.admin || e.views.some((e) => e.mode === "code"));
	}
	get closable() {
		let e = this.data?.access;
		return !!e && (e.page_code && e.page_open && !e.admin || e.views.some((e) => e.mode === "code" && !e.refusal));
	}
	get person() {
		return this.data?.access.views.find((e) => e.id === this.view);
	}
	connectedCallback() {
		super.connectedCallback(), this.tab = this.start, this.touched = Date.now(), this.idle = window.setInterval(this.look, 15e3);
		for (let e of [
			"pointerdown",
			"keydown",
			"wheel",
			"touchmove"
		]) window.addEventListener(e, this.touch, { passive: !0 });
		document.addEventListener("visibilitychange", this.look);
	}
	disconnectedCallback() {
		clearInterval(this.idle);
		for (let e of [
			"pointerdown",
			"keydown",
			"wheel",
			"touchmove"
		]) window.removeEventListener(e, this.touch);
		document.removeEventListener("visibilitychange", this.look), this.coded && this.call("finance_lock").catch(() => void 0), this.data = void 0, this.items = void 0, this.loose = [], this.receipts = {}, this.byPerson = void 0, this.view = K, super.disconnectedCallback();
	}
	async lock() {
		this.items = void 0, this.loose = [], this.receipts = {}, this.sorted = void 0, this.setting = void 0, this.byPerson = void 0, this.named = void 0, this.data = void 0;
		try {
			await this.call("finance_lock");
		} catch {}
		await this.load();
	}
	async unlock(e) {
		e.preventDefault();
		let t = e.currentTarget, n = String(new FormData(t).get("code") || "");
		if (n) {
			this.busy = !0, this.problem = "", t.reset();
			try {
				await this.call("finance_unlock", {
					code: n,
					view: this.view
				}), this.touch(), await this.load();
			} catch (e) {
				this.problem = this.why(e);
			} finally {
				this.busy = !1;
			}
			await this.updateComplete, this.renderRoot.querySelector("form.lock input")?.focus();
		}
	}
	show(e) {
		e !== this.view && (this.view = e, this.choose("overview"), this.setting = void 0, this.managing = !1, this.data = this.data && {
			...this.data,
			month: void 0,
			locked: void 0
		}, this.items = void 0, this.receipts = {}, this.filters = {
			month: "",
			search: "",
			account: "",
			category: ""
		}, this.load());
	}
	get edits() {
		return !!this.data?.edit;
	}
	get today() {
		let e = /* @__PURE__ */ new Date();
		return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}`;
	}
	updated(e) {
		super.updated(e), e.has("analysis") && e.get("analysis") !== void 0 && (this.choose("overview"), this.load()), e.has("tab") && e.get("tab") !== void 0 && this.renderRoot.querySelector(".tabs .active")?.scrollIntoView({
			block: "nearest",
			inline: "nearest"
		});
	}
	async load() {
		let e = ++this.sequence;
		try {
			let t = await this.call("finance", {
				view: this.view,
				...this.month ? { month: this.month } : {}
			}), [n, r, i] = t.state.ready && !t.locked && !this.analysis ? await Promise.all([
				this.call("finance_items", {
					...this.filters,
					view: this.view,
					search: this.filters.search.trim(),
					limit: this.shown
				}),
				this.call("finance_items", {
					view: this.view,
					category: "none",
					limit: 5
				}),
				this.tab === "people" ? this.call("finance_people", this.year ? { year: this.year } : {}) : void 0
			]) : [
				void 0,
				void 0,
				void 0
			];
			if (e !== this.sequence) return;
			if (this.view !== "family" && !t.access.views.some((e) => e.id === this.view)) {
				this.view = K, this.load();
				return;
			}
			i && (this.byPerson = i), this.data = t, this.month = t.month?.month || this.month, this.items = n?.items, this.count = n?.count || 0, this.total = n?.total || 0, this.loose = r?.items || [];
		} catch (t) {
			e === this.sequence && (this.problem = this.why(t));
		}
	}
	async change(e, t) {
		this.busy = !0, this.problem = "", this.told = "";
		try {
			return await this.call(e, t) || {};
		} catch (e) {
			this.problem = this.why(e);
			return;
		} finally {
			await this.load(), this.busy = !1;
		}
	}
	choose(e) {
		this.tab = e, this.problem = "", this.told = "", this.sorted = void 0, this.named = void 0, this.dividing = "", e === "people" && this.load();
	}
	go(e) {
		this.month = e, this.told = "", this.load();
	}
	filter(e, t = !1) {
		this.filters = {
			...this.filters,
			...e
		}, this.shown = Yr, this.sorted = void 0, this.named = void 0, this.dividing = "", clearTimeout(this.wait), t ? this.wait = window.setTimeout(() => void this.load(), 250) : this.load();
	}
	open(e) {
		this.choose("items"), this.filter({
			month: "",
			search: "",
			account: "",
			category: "",
			...e
		});
	}
	async renew() {
		this.busy = !0, this.problem = "";
		try {
			await this.call("actual_sync");
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			await this.load(), this.busy = !1;
		}
	}
	async askBank() {
		this.problem = "", this.told = "";
		try {
			let e = await this.call("actual_bank");
			this.data &&= {
				...this.data,
				state: e
			}, e.started || (this.told = this.s("The bank was asked just now. Wait a few minutes.", "De bank is net nog gevraagd. Wacht een paar minuten."));
		} catch (e) {
			this.problem = this.why(e);
		}
	}
	render() {
		let e = [
			[
				"overview",
				"mdi:chart-bar",
				this.s("Overview", "Overzicht")
			],
			[
				"items",
				"mdi:format-list-bulleted",
				this.s("Transactions", "Transacties")
			],
			[
				"budget",
				"mdi:wallet-outline",
				"Budget"
			],
			[
				"people",
				"mdi:account-multiple-outline",
				this.s("Per person", "Per persoon")
			],
			[
				"receipts",
				"mdi:receipt-text-outline",
				this.s("Receipts", "Bonnen")
			]
		], t = this.data, n = t?.access, r = this.person, i = this.view === K;
		if (t?.locked === "finance_locked") return this.door(n.page_digits, this.s("This page is locked", "Deze pagina is beveiligd"), n.views.some((e) => e.mine && e.mode === "code") ? this.s("Give the code of the page, or your own.", "Geef de code van de pagina, of die van jezelf.") : this.s("Give the code to see it.", "Geef de code om hem te bekijken."));
		let a = (e) => e.refusal === "finance_private" ? "mdi:account-lock-outline" : e.mode === "code" ? e.refusal ? "mdi:lock-outline" : "mdi:lock-open-variant-outline" : "mdi:account", o = (e, t, n) => E`<button class=${this.view === e ? "active" : ""} aria-pressed=${this.view === e} @click=${() => this.show(e)}><ha-icon icon=${t}></ha-icon>${n}</button>`;
		return E`${n?.views.length || this.closable ? E`<div class="row top">${n.views.length ? E`<div class="views" role="group" aria-label=${this.s("Whose accounts", "Van wie")}>${o(K, "mdi:account-group", this.s("Together", "Gezamenlijk"))}${n.views.map((e) => o(e.id, a(e), e.name))}</div>` : O}${this.closable ? E`<button class="text lock-now" @click=${() => void this.lock()}><ha-icon icon="mdi:lock-outline"></ha-icon>${this.s("Lock", "Vergrendelen")}</button>` : O}</div>` : O}
      ${t?.locked === "finance_own_locked" && r ? this.door(r.digits, r.mine ? this.s("Your own accounts", "Je eigen rekeningen") : this.s(`Accounts of ${r.name}`, `Rekeningen van ${r.name}`), this.s("Give the code to open them.", "Geef de code om ze te openen.")) : t?.locked && r ? E`<section class="card center"><ha-icon icon="mdi:account-lock-outline"></ha-icon><h3>${this.s(`Accounts of ${r.name}`, `Rekeningen van ${r.name}`)}</h3><p class="muted">${this.s(`Only ${r.name} can open these, with the own Home Assistant account.`, `Alleen ${r.name} kan deze openen, met het eigen Home Assistant-account.`)}</p></section>` : this.analysis ? this.money_() : E`<nav class="tabs" role="tablist" aria-label=${this.s("Finance", "Financiën")}>${e.filter(([e]) => i || e !== "people" && e !== "receipts").map(([e, t, n]) => E`<button role="tab" aria-selected=${this.tab === e} class=${this.tab === e ? "active" : ""} @click=${() => this.choose(e)}><ha-icon icon=${t}></ha-icon><span>${n}</span></button>`)}</nav>
      ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}${this.told ? E`<p class="told" role="status">${this.told}</p>` : O}
      ${this.tab === "receipts" ? t ? E`<family-organizer-purchases .hass=${this.hass} .language=${this.language} .lists=${this.lists} .canAdd=${this.canAdd} .people=${this.edits && t.people || []} @settings=${this.settings}></family-organizer-purchases>` : E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>` : this.money_()}`}`;
	}
	door(e, t, n) {
		return E`<section class="card center"><ha-icon icon="mdi:lock-outline"></ha-icon><h3>${t}</h3><p class="muted">${n}</p>${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}<form class="lock" @submit=${(e) => void this.unlock(e)}><input name="code" type="password" inputmode=${e ? "numeric" : "text"} autocomplete="off" maxlength="64" aria-label=${this.s("PIN or password", "Pincode of wachtwoord")} autofocus required><button class="primary" ?disabled=${this.busy}>${this.s("Open", "Openen")}</button></form></section>`;
	}
	money_() {
		let e = this.data, t = e?.state;
		if (!e || !t) return this.problem ? O : E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
		if (!t.connected) return E`<section class="card center"><ha-icon icon="mdi:wallet-outline"></ha-icon><h3>${this.s("Your money in one place", "Jullie geld op één plek")}</h3><p class="muted">${t.edit ? this.s("Connect Actual Budget in Settings. Then you see here what comes in, what goes out and what is left.", "Koppel Actual Budget bij Instellingen. Dan zie je hier wat er binnenkomt, wat eruit gaat en wat er over is.") : this.s("A parent can connect Actual Budget in Settings.", "Een ouder kan Actual Budget koppelen bij Instellingen.")}</p>${t.edit ? E`<button class="primary" @click=${this.settings}>${this.s("To Settings", "Naar Instellingen")}</button>` : O}</section>`;
		let n = t.problem ? E`<div class="warning" role="alert"><ha-icon icon="mdi:alert-outline"></ha-icon><p>${t.problem === "actual_login" ? this.s("Actual asks to sign in again.", "Actual vraagt om opnieuw in te loggen.") : _r(t.problem, this.s)}${t.ready ? ` ${this.s("What you see is from the last time that it worked.", "Je ziet de stand van de laatste keer dat het lukte.")}` : ""}</p>${t.edit ? E`<button @click=${this.settings}>${this.s("To Settings", "Naar Instellingen")}</button>` : O}</div>` : O;
		return e.month ? this.analysis ? E`${n}<family-organizer-analysis .hass=${this.hass} .language=${this.language} .view=${this.view} .others=${this.view === "family" && e.access.views.length > 0}></family-organizer-analysis>` : E`${n}${this.tab === "overview" ? this.overview(e) : this.tab === "items" ? this.transactions(e) : this.tab === "people" ? this.perPerson(e) : this.budget(e)}` : E`${n}${t.problem ? O : E`<p class="status" role="status"><span class="spin"></span>${this.s("Reading the budget in Actual…", "Budget uit Actual lezen…")}</p>`}`;
	}
	monthSwitch(e) {
		let t = e.months[0].month, n = e.month.month, r = this.tab === "budget" ? q(this.today, 12) : this.today;
		return E`<div class="head month"><button class="round" aria-label=${this.s("Previous month", "Vorige maand")} ?disabled=${n <= t} @click=${() => this.go(q(n, -1))}><ha-icon icon="mdi:chevron-left"></ha-icon></button><h3 aria-live="polite">${this.long(n)}</h3><button class="round" aria-label=${this.s("Next month", "Volgende maand")} ?disabled=${n >= r} @click=${() => this.go(q(n, 1))}><ha-icon icon="mdi:chevron-right"></ha-icon></button></div>`;
	}
	overview(e) {
		let t = e.months, n = e.month, r = t.slice(-12), i = t.find((e) => e.month === n.month) || {
			month: n.month,
			in: 0,
			out: 0
		}, a = Math.max(...r.flatMap((e) => [e.in, e.out]), 1), o = i.in - i.out, s = gr(t, n.month), c = pr(n), l = Math.max(...c.map((e) => Math.max(e.total, e.budget)), 1), u = e.accounts.filter((e) => !e.off_budget), d = e.accounts.filter((e) => e.off_budget), f = (e) => e.reduce((e, t) => e + t.balance, 0), p = (e) => `height:${Math.max(e / a * 100, 0)}%`;
		return E`${e.access.nobody ? E`<div class="warning note" role="status"><ha-icon icon="mdi:account-question-outline"></ha-icon><p>${e.access.nobody === 1 ? this.s("One account is not shown yet, because nobody said whose it is.", "Eén rekening wordt nog niet getoond, omdat nog niet gekozen is van wie die is.") : this.s(`${e.access.nobody} accounts are not shown yet, because nobody said whose they are.`, `${e.access.nobody} rekeningen worden nog niet getoond, omdat nog niet gekozen is van wie ze zijn.`)}</p><button @click=${this.settings}>${this.s("Choose", "Kiezen")}</button></div>` : O}
      <div class="split"><section class="card">${this.monthSwitch(e)}
        <dl class="flow"><div><dt><i class="in"></i>${this.s("In", "Erin")}</dt><dd>${this.cents(i.in)}</dd></div><div><dt><i class="out"></i>${this.s("Out", "Eruit")}</dt><dd>${this.cents(i.out)}</dd></div><div class="net"><dt>${o < 0 ? this.s("Short", "Tekort") : this.s("Left over", "Over")}</dt><dd class=${o < 0 ? "minus" : "plus"}>${this.cents(Math.abs(o))}</dd></div></dl>
        ${s === void 0 ? O : E`<p class="muted small">${this.s(`Usually ${this.cents(s, !0)} goes out in a month.`, `Gemiddeld gaat er ${this.cents(s, !0)} per maand uit.`)}</p>`}
        ${r.length > 1 ? E`<div class="bars" role="group" aria-label=${this.s("Choose a month", "Kies een maand")}>${r.map((e) => E`<button class=${e.month === n.month ? "active" : ""} aria-pressed=${e.month === n.month} title=${`${this.long(e.month)}: ${this.s("in", "erin")} ${this.cents(e.in)}, ${this.s("out", "eruit")} ${this.cents(e.out)}`} aria-label=${`${this.long(e.month)}: ${this.s("in", "erin")} ${this.cents(e.in)}, ${this.s("out", "eruit")} ${this.cents(e.out)}`} @click=${() => this.go(e.month)}><span class="pair"><i class="in" style=${p(e.in)}></i><i class="out" style=${p(e.out)}></i></span><small>${this.day(`${e.month}-01`, { month: "short" }).replace(".", "")}</small></button>`)}</div>` : O}</section>
      <section class="card"><div class="head"><h3>${this.view === "family" ? e.access.views.length ? this.s("Joint accounts", "Gezamenlijke rekeningen") : this.s("Accounts", "Rekeningen") : this.s(`Accounts of ${this.person?.name}`, `Rekeningen van ${this.person?.name}`)}</h3><b class="total">${this.cents(f(u))}</b></div>
        <ul class="accounts">${u.map((e) => E`<li><button @click=${() => this.open({ account: e.id })}><ha-icon icon=${e.bank ? "mdi:bank-outline" : "mdi:wallet-outline"}></ha-icon><span>${e.name}</span><b class=${e.balance < 0 ? "minus" : ""}>${this.cents(e.balance)}</b></button></li>`)}</ul>
        ${d.length ? E`<h4>${this.s("Outside the budget", "Buiten het budget")}</h4><ul class="accounts">${d.map((e) => E`<li><button @click=${() => this.open({ account: e.id })}><ha-icon icon="mdi:chart-line"></ha-icon><span>${e.name}</span><b class=${e.balance < 0 ? "minus" : ""}>${this.cents(e.balance)}</b></button></li>`)}</ul>` : O}
        ${this.bank(e.state)}</section>
      ${e.unsorted ? E`<section class="card wide"><div class="head"><h3>${this.s("Still to sort", "Nog indelen")}<span class="badge">${e.unsorted}</span></h3>${e.unsorted > this.loose.length ? E`<button class="text" @click=${() => this.open({ category: "none" })}>${this.s("See all", "Alles bekijken")}</button>` : O}</div><p class="muted small">${this.edits ? this.s("Choose where it belongs. Then the overview and the budget are right.", "Kies waar het bij hoort. Dan kloppen het overzicht en het budget.") : this.s("These have no category yet.", "Deze hebben nog geen categorie.")}</p>${this.remember()}<ul class="items">${lr(this.loose, (e) => e.id, (t) => this.item(t, e))}</ul></section>` : this.sorted || this.named ? E`<section class="card wide">${this.remember()}</section>` : O}
      <section class="card wide"><div class="head"><h3>${this.s("Where it went", "Waar het heen ging")}</h3><button class="text" @click=${() => this.choose("budget")}>${this.s("To the budget", "Naar het budget")}</button></div>
        ${c.length || n.unsorted.out || n.moved.out ? E`<ul class="kinds">${c.map((e) => E`<li><button @click=${() => this.open({
			month: n.month,
			category: e.id
		})}><span class="name">${e.name}<small class="muted">${e.group}</small></span><b>${this.cents(e.total)}</b><span class="track"><i class=${e.budget && e.left < 0 ? "over" : ""} style=${`width:${Math.max(e.total / l * 100, 1)}%`}></i>${e.budget > 0 ? E`<em style=${`left:${e.budget / l * 100}%`} title=${this.s(`Planned: ${this.cents(e.budget)}`, `Gepland: ${this.cents(e.budget)}`)}></em>` : O}</span></button></li>`)}
          ${n.unsorted.out ? E`<li><button @click=${() => this.open({
			month: n.month,
			category: "none"
		})}><span class="name">${this.s("Not sorted yet", "Nog niet ingedeeld")}</span><b>${this.cents(n.unsorted.out)}</b><span class="track"><i class="none" style=${`width:${Math.min(Math.max(n.unsorted.out / l * 100, 1), 100)}%`}></i></span></button></li>` : O}
          ${n.moved.out ? E`<li><button @click=${() => this.open({ month: n.month })}><span class="name">${this.view === "family" ? this.s("To accounts of one person", "Naar rekeningen van één persoon") : this.s("To other accounts at home", "Naar andere rekeningen thuis")}</span><b>${this.cents(n.moved.out)}</b><span class="track"><i class="none" style=${`width:${Math.min(Math.max(n.moved.out / l * 100, 1), 100)}%`}></i></span></button></li>` : O}</ul>${c.some((e) => e.budget > 0) ? E`<p class="muted small legend"><em></em>${this.s("The line is what was planned.", "Het streepje is wat er gepland was.")}</p>` : O}` : E`<p class="muted">${this.s("Nothing went out in this month yet.", "In deze maand is er nog niets uitgegaan.")}</p>`}</section>${this.person?.mine ? this.security(this.person) : O}</div>`;
	}
	security(e) {
		let t = (t, n, r, i, a) => E`<button role="radio" aria-checked=${e.mode === t} class=${e.mode === t ? "active" : ""} ?disabled=${this.busy} @click=${a}><ha-icon icon=${n}></ha-icon><span><b>${r}</b><small class="muted">${i}</small></span></button>`, n = async (t) => {
			(e.mode !== "code" || await this.setCode("own", null)) && await this.change("finance_share", { on: t });
		};
		return E`<section class="card wide"><h3>${this.s("Who can open this?", "Wie kan dit openen?")}</h3><div class="choices" role="radiogroup" aria-label=${this.s("Who can open this?", "Wie kan dit openen?")}>
        ${t("me", "mdi:account-lock-outline", this.s("Only me", "Alleen ik"), this.s("Without a code, on your own Home Assistant account.", "Zonder code, op je eigen Home Assistant-account."), () => {
			this.setting = void 0, e.mode !== "me" && n(!1);
		})}
        ${t("code", "mdi:lock-outline", this.s("With a code", "Met een code"), this.s("You too. It is asked again when you leave the page, or do nothing for five minutes.", "Ook jij. Hij wordt opnieuw gevraagd als je de pagina verlaat of vijf minuten niets doet."), () => {
			this.setting = "own", this.problem = "";
		})}
        ${t("open", "mdi:account-group-outline", this.s("Everybody", "Iedereen"), this.s("Everybody who may see Finance can look, but not change anything.", "Iedereen die Financiën mag zien kan kijken, maar niets wijzigen."), () => {
			this.setting = void 0, e.mode !== "open" && n(!0);
		})}</div>
      ${this.setting === "own" ? this.codeForm("own") : O}</section>`;
	}
	bank(e) {
		let t = (e) => new Date(e).toLocaleString(this.language, {
			day: "numeric",
			month: "long",
			hour: "2-digit",
			minute: "2-digit"
		}), n = e.bank;
		return E`${n.problems.map((e) => E`<p class="problem small">${vr(e, this.s)}</p>`)}
      <div class="row foot"><p class="muted small">${n.busy ? E`<span class="status"><span class="spin"></span>${this.s("Asking the bank…", "Bij de bank ophalen…")}</span>` : [e.last ? this.s(`Read from Actual on ${t(e.last)}`, `Uit Actual gelezen op ${t(e.last)}`) : "", n.last ? this.s(`asked the bank on ${t(n.last)}`, `bij de bank opgehaald op ${t(n.last)}`) : ""].filter(Boolean).join(", ")}</p>
        ${n.possible && e.edit ? E`<button ?disabled=${n.busy} @click=${() => void this.askBank()}><ha-icon icon="mdi:bank-transfer-in"></ha-icon>${this.s("Ask the bank", "Ophalen bij de bank")}</button>` : O}
        <button class="text" ?disabled=${this.busy} @click=${() => void this.renew()}><ha-icon icon="mdi:refresh"></ha-icon>${this.s("Renew", "Vernieuwen")}</button>
        ${e.address ? E`<a class="text" href=${e.address} target="_blank" rel="noopener noreferrer"><ha-icon icon="mdi:open-in-new"></ha-icon>${this.s("Open Actual", "Actual openen")}</a>` : O}</div>`;
	}
	options(e, t, n) {
		return E`${t && n && !e.categories.some((e) => e.categories.some((e) => e.id === t)) ? E`<option value=${t} selected>${n}</option>` : O}${this.choices(e, t)}`;
	}
	choices(e, t) {
		return e.categories.map((e) => E`<optgroup label=${e.name}>${e.categories.map((e) => E`<option value=${e.id} .selected=${P(e.id === t)}>${e.name}</option>`)}</optgroup>`);
	}
	name(e, t) {
		return t && (e.categories.flatMap((e) => e.categories).find((e) => e.id === t)?.name || e.month.groups.flatMap((e) => e.categories).find((e) => e.id === t)?.name) || "";
	}
	transactions(e) {
		let t = [...e.months].reverse(), { month: n, search: r, account: i, category: a } = this.filters, o = (e) => e.target.value, s = n || r.trim() || i || a;
		return E`<section class="card"><div class="filters"><input type="search" .value=${r} placeholder=${this.s("Search, such as Shell or 12,50", "Zoek, bijvoorbeeld Shell of 12,50")} aria-label=${this.s("Search in all transactions", "Zoek in alle transacties")} @input=${(e) => this.filter({ search: e.target.value }, !0)}>
        <select aria-label=${this.s("Month", "Maand")} .value=${n} @change=${(e) => this.filter({ month: o(e) })}><option value="" .selected=${P(!n)}>${this.s("All months", "Alle maanden")}</option>${t.map((e) => E`<option value=${e.month} .selected=${P(e.month === n)}>${this.long(e.month)}</option>`)}</select>
        <select aria-label=${this.s("Account", "Rekening")} .value=${i} @change=${(e) => this.filter({ account: o(e) })}><option value="" .selected=${P(!i)}>${this.s("All accounts", "Alle rekeningen")}</option>${e.accounts.map((e) => E`<option value=${e.id} .selected=${P(e.id === i)}>${e.name}</option>`)}</select>
        <select aria-label=${this.s("Category", "Categorie")} .value=${a} @change=${(e) => this.filter({ category: o(e) })}><option value="" .selected=${P(!a)}>${this.s("All categories", "Alle categorieën")}</option><option value="none" .selected=${P(a === "none")}>${this.s("Still to sort", "Nog indelen")}</option>${this.options(e, a)}</select></div>
      <div class="head"><p class="muted small" role="status">${this.s(`${this.count} ${this.count === 1 ? "transaction" : "transactions"}`, `${this.count} ${this.count === 1 ? "transactie" : "transacties"}`)}${s && this.count ? E` · ${this.s("together", "samen")} <b>${this.cents(this.total)}</b>` : O}</p>${s ? E`<button class="text" @click=${() => this.filter({
			month: "",
			search: "",
			account: "",
			category: ""
		})}>${this.s("Show everything", "Alles tonen")}</button>` : O}</div>
      ${this.remember()}
      ${this.items?.length ? E`<ul class="items">${lr(this.items, (e) => e.id, (t, n) => E`${t.date === this.items[n - 1]?.date ? O : E`<li class="date">${this.day(t.date, {
			weekday: "long",
			day: "numeric",
			month: "long",
			...t.date.slice(0, 4) === this.today.slice(0, 4) ? {} : { year: "numeric" }
		})}</li>`}${this.item(t, e, !0)}`)}</ul>${this.count > this.items.length ? E`<button @click=${() => {
			this.shown += Yr, this.load();
		}} ?disabled=${this.shown >= 500}>${this.shown >= 500 ? this.s("Search to see older ones", "Zoek om oudere te zien") : this.s("Show more", "Meer tonen")}</button>` : O}` : E`<p class="muted">${this.s("Nothing found.", "Niets gevonden.")}</p>`}</section>`;
	}
	item(e, t, n = !1) {
		let r = t.accounts.find((t) => t.id === e.account)?.name, i = e.id in this.receipts, a = this.receipts[e.id], o = [
			n ? "" : this.day(e.date, {
				day: "numeric",
				month: "short"
			}),
			r,
			e.transfer ? this.s("between accounts", "tussen rekeningen") : e.start ? this.s("balance at the start", "beginsaldo") : e.notes,
			e.cleared ? "" : this.s("not final yet", "nog niet definitief")
		].filter(Boolean).join(" · ");
		return E`<li class="item"><span class="who"><b>${e.payee || this.s("Unknown", "Onbekend")}</b><small class="muted" title=${o}>${o}</small></span><b class=${`amount ${e.amount > 0 ? "plus" : ""}`}>${e.amount > 0 ? "+" : ""}${this.cents(e.amount)}</b>
      <span class="sort">${e.receipt ? E`<button class="text receipt-button" aria-expanded=${i} @click=${() => void this.receipt(e)}><ha-icon icon="mdi:receipt-text-outline"></ha-icon>${this.s("Receipt", "Bon")}</button>` : O}
        ${e.sortable && this.edits ? E`<select class=${e.category ? "" : "empty"} aria-label=${this.s(`Category of ${e.payee}`, `Categorie van ${e.payee}`)} ?disabled=${this.busy} @change=${(t) => void this.sort(e, t.target.value)}><option value="" .selected=${P(!e.category)}>${this.s("Choose a category", "Kies een categorie")}</option>${this.options(t, e.category, e.category_name)}</select>` : e.category ? E`<span class="chip">${e.category_name}</span>` : O}${this.forWhom(e, t)}</span>
      ${this.dividing === e.id ? this.divide(e, t) : O}
      ${i ? a ? E`<ul class="lines">${a.lines.map((e, n) => E`<li><span>${e.name}${ar(e, this.money, this.number) ? E`<small class="muted">${ar(e, this.money, this.number)}</small>` : O}</span>${this.lineFor(a.id, n, e, this.edits && t.people || [])}<b>${e.amount === void 0 ? "" : this.money(e.amount)}</b></li>`)}${a.discounts.map((e) => E`<li class="plus"><span>${e.name}</span><b>−${this.money(e.amount)}</b></li>`)}</ul>` : E`<p class="status lines"><span class="spin"></span>${this.s("Loading…", "Laden…")}</p>` : O}</li>`;
	}
	async receipt(e) {
		if (e.id in this.receipts) {
			let { [e.id]: t, ...n } = this.receipts;
			this.receipts = n;
			return;
		}
		this.receipts = {
			...this.receipts,
			[e.id]: null
		};
		try {
			let t = await this.call("purchase", { purchase_id: e.receipt });
			this.receipts = {
				...this.receipts,
				[e.id]: t
			};
		} catch (t) {
			let { [e.id]: n, ...r } = this.receipts;
			this.receipts = r, this.problem = this.why(t);
		}
	}
	async lineChanged(e) {
		let t = await this.call("purchase", { purchase_id: e });
		this.receipts = Object.fromEntries(Object.entries(this.receipts).map(([n, r]) => [n, r?.id === e ? t : r]));
	}
	forWhom(e, t) {
		let n = t.people || [], r = e.for;
		if (!r || !n.length) return O;
		let i = (e) => n.find((t) => t.id === e)?.name || "", a = r.parts.length ? r.parts.map((e) => `${i(e.person)} ${this.cents(e.amount)}`).join(", ") : "";
		return this.edits ? E`<select class=${`for ${r.person || a ? "named" : ""}`} title=${a} aria-label=${this.s(`For whom was ${e.payee}`, `Voor wie was ${e.payee}`)} ?disabled=${this.busy} @change=${(t) => {
			let n = t.target;
			n.value === "divide" ? (this.dividing = e.id, this.named = void 0, n.value = r.person || (a ? "divided" : "")) : this.setPerson(e, n.value);
		}}><option value="" .selected=${P(!r.person && !a)}>${this.s("For whom?", "Voor wie?")}</option>${a ? E`<option value="divided" selected disabled>${this.s("Divided", "Verdeeld")}</option>` : O}${n.map((e) => E`<option value=${e.id} .selected=${P(e.id === r.person)}>${e.name}</option>`)}<option value="divide">${this.s("Divide…", "Verdelen…")}</option></select>` : r.person || a ? E`<span class="chip">${a || i(r.person)}</span>` : O;
	}
	async setPerson(e, t) {
		this.named = void 0, this.sorted = void 0, this.dividing = "", await this.change("finance_for", {
			transaction_id: e.id,
			person: t || null
		}) && t && e.learns && (this.named = {
			item: e,
			person: t
		});
	}
	divide(e, t) {
		let n = new Map((e.for?.parts || []).map((e) => [e.person, e.amount]));
		return E`<form class="divide" @submit=${(n) => void this.saveParts(n, e, t)}><p class="muted small">${this.s(`How much of ${this.cents(-e.amount)} was for whom? What is left is for the whole family.`, `Hoeveel van ${this.cents(-e.amount)} was voor wie? Wat overblijft is voor het hele gezin.`)}</p>
      <div class="parts">${t.people.map((e) => E`<label>${e.name}<input name=${e.id} inputmode="decimal" autocomplete="off" .defaultValue=${n.has(e.id) ? fr(n.get(e.id), this.language) : ""} placeholder="0"></label>`)}</div>
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Save", "Opslaan")}</button><button type="button" class="text" @click=${() => {
			this.dividing = "";
		}}>${this.s("Cancel", "Annuleren")}</button></div></form>`;
	}
	async saveParts(e, t, n) {
		e.preventDefault();
		let r = new FormData(e.currentTarget), i = [];
		for (let e of n.people) {
			let t = String(r.get(e.id) || "").trim(), n = t ? dr(t) : 0;
			if (n === void 0 || n < 0) {
				this.problem = this.s("That is not an amount.", "Dat is geen bedrag.");
				return;
			}
			n && i.push({
				person: e.id,
				amount: n
			});
		}
		await this.change("finance_for", {
			transaction_id: t.id,
			parts: i
		}) && (this.dividing = "");
	}
	async sort(e, t) {
		this.sorted = void 0, this.named = void 0, await this.change("finance_category", {
			view: this.view,
			ids: [e.id],
			category_id: t || null
		}) && t && e.learns && (this.sorted = {
			item: e,
			category: t
		});
	}
	remember() {
		let e = this.named;
		if (e && this.data) {
			let t = this.data.people?.find((t) => t.id === e.person)?.name || "", n = e.item.payee;
			return E`<div class="ask row" role="status"><p>${this.s(`Is ${n} always for ${t}?`, `Is ${n} voortaan altijd voor ${t}?`)}<small class="muted">${this.s("Also what was paid there before.", "Ook wat daar eerder betaald is.")}</small></p><button class="primary" ?disabled=${this.busy} @click=${async () => {
				this.named = void 0, await this.change("finance_for", {
					transaction_id: e.item.id,
					person: e.person,
					remember: !0
				}) && (this.told = this.s("Remembered.", "Onthouden."));
			}}>${this.s("Yes, always", "Ja, altijd")}</button><button class="text" @click=${() => {
				this.named = void 0;
			}}>${this.s("Only this one", "Alleen deze")}</button></div>`;
		}
		let t = this.sorted;
		if (!t || !this.data) return O;
		let n = this.name(this.data, t.category), r = t.item.payee;
		return E`<div class="ask row" role="status"><p>${this.s(`Always put ${r} in ${n}?`, `${r} voortaan altijd bij ${n}?`)}<small class="muted">${this.s("Also those that are not sorted yet. Actual remembers it as a rule.", "Ook wat nog niet is ingedeeld. Actual onthoudt het als regel.")}</small></p><button class="primary" ?disabled=${this.busy} @click=${async () => {
			this.sorted = void 0;
			let e = await this.change("finance_category", {
				view: this.view,
				ids: [t.item.id],
				category_id: t.category,
				remember: !0
			});
			e && (this.told = (e.changed || 1) > 1 ? this.s(`Remembered, and ${e.changed - 1} more sorted.`, `Onthouden, en nog ${e.changed - 1} ingedeeld.`) : this.s("Remembered.", "Onthouden."));
		}}>${this.s("Yes, always", "Ja, altijd")}</button><button class="text" @click=${() => {
			this.sorted = void 0;
		}}>${this.s("Only this one", "Alleen deze")}</button></div>`;
	}
	budget(e) {
		if (!e.planned) return E`<section class="card"><h3>${this.view === "family" ? this.s("No categories yet", "Nog geen categorieën") : this.s(`Own categories for ${this.person?.name}`, `Eigen categorieën voor ${this.person?.name}`)}</h3><p class="muted">${this.s("With own categories this page has a budget of its own. Nobody else sees them. Until then you can choose those of the household.", "Met eigen categorieën heeft deze pagina een eigen budget. Niemand anders ziet ze. Tot die tijd kun je die van het gezin kiezen.")}</p>${this.edits ? this.newGroup(this.person?.name || "", this.s("Clothes, Hobby, Going out, Subscriptions, Presents", "Kleding, Hobby, Uitjes, Abonnementen, Cadeaus")) : O}</section>`;
		let t = e.month, n = t.groups.filter((e) => !e.income), r = t.groups.filter((e) => e.income), i = mr(n.flatMap((e) => e.categories)), a = t.to_budget, o = i.budget === 0;
		return E`<section class="card">${this.monthSwitch(e)}
      ${t.partial ? E`<p class="muted small">${this.s("Only the accounts and categories of this page count here. Actual counts everything together.", "Hier tellen alleen de rekeningen en categorieën van deze pagina mee. Actual telt alles bij elkaar.")}</p>` : O}
      <dl class="flow">${a === null ? O : E`<div class="net"><dt>${a < 0 ? this.s("Planned too much", "Te veel verdeeld") : this.s("Still to divide", "Nog te verdelen")}</dt><dd class=${a < 0 ? "minus" : a > 0 ? "plus" : ""}>${this.cents(Math.abs(a))}</dd></div>`}<div><dt>${this.s("Planned", "Gepland")}</dt><dd>${this.cents(i.budget)}</dd></div><div><dt>${this.s("Spent", "Uitgegeven")}</dt><dd>${this.cents(i.total)}</dd></div><div><dt>${this.s("Left", "Over")}</dt><dd class=${i.left < 0 ? "minus" : ""}>${this.cents(i.left)}</dd></div></dl>
      ${this.edits ? E`<div class="row">${o ? E`<p class="muted small grow">${this.s("Nothing is planned for this month yet.", "Voor deze maand is nog niets gepland.")}</p>` : E`<p class="muted small grow">${this.s("Tap an amount below Planned to change it.", "Tik op een bedrag onder Gepland om het te veranderen.")}</p>`}<button class=${o ? "primary" : ""} ?disabled=${this.busy} @click=${() => void this.copy(t.month)}><ha-icon icon="mdi:content-copy"></ha-icon>${this.s("Take over from last month", "Overnemen van vorige maand")}</button></div>` : O}</section>
      ${n.map((t) => this.group(t, e, !0))}${r.map((n) => this.group(n, e, t.tracking))}${this.edits ? this.manage(e) : O}`;
	}
	manage(e) {
		let t = e.access.views, n = this.view, r = (e, r) => t.length ? E`<select aria-label=${this.s(`For whom is ${r}`, `Van wie is ${r}`)} ?disabled=${this.busy} @change=${(t) => void this.change("finance_categories_give", {
			ids: e,
			owner: t.target.value,
			view: n
		})}><option value=${K} .selected=${P(n === K)}>${this.s("Together", "Gezamenlijk")}</option>${t.map((e) => E`<option value=${e.id} .selected=${P(n === e.id)}>${e.name}</option>`)}</select>` : O;
		return E`<section class="card"><div class="head"><h3>${this.s("Categories", "Categorieën")}</h3><button class="text" aria-expanded=${this.managing} @click=${() => {
			this.managing = !this.managing;
		}}>${this.managing ? this.s("Close", "Sluiten") : this.s("Manage", "Beheren")}</button></div>
      ${this.managing ? E`<p class="muted small">${t.length ? this.s("Everybody has categories of their own, and so has the household. Choose for whom a group is, or add something. Renaming and removing is done in Actual.", "Iedereen heeft eigen categorieën, en het gezin ook. Kies van wie een groep is, of voeg iets toe. Hernoemen en verwijderen doe je in Actual.") : this.s("Renaming and removing is done in Actual.", "Hernoemen en verwijderen doe je in Actual.")}</p>
        <ul class="manage">${e.categories.map((e) => E`<li><div class="head"><b>${e.name}</b>${e.income ? O : r(e.categories.map((e) => e.id), e.name)}</div>
          ${e.income ? E`<ul>${e.categories.map((e) => E`<li class="head"><span>${e.name}</span>${r([e.id], e.name)}</li>`)}</ul>` : E`<p class="muted small">${e.categories.map((e) => e.name).join(", ")}</p>`}
          <form class="row add" @submit=${(t) => void this.add(t, { group_id: e.id })}><input name="names" maxlength="300" autocomplete="off" placeholder=${this.s("New category", "Nieuwe categorie")} aria-label=${this.s(`New category in ${e.name}`, `Nieuwe categorie in ${e.name}`)} required><button ?disabled=${this.busy}>${this.s("Add", "Toevoegen")}</button></form></li>`)}</ul>
        <h4>${this.s("New group", "Nieuwe groep")}</h4>${this.newGroup("", "")}` : O}</section>`;
	}
	newGroup(e, t) {
		return E`<form class="ask" @submit=${(e) => void this.add(e)}><label>${this.s("Name of the group", "Naam van de groep")}<input name="group" maxlength="60" autocomplete="off" .defaultValue=${e} required></label><label>${this.s("Categories, with commas in between", "Categorieën, met komma's ertussen")}<input name="names" maxlength="600" autocomplete="off" .defaultValue=${t} required></label><div class="row"><button class="primary" ?disabled=${this.busy}>${this.s("Make them", "Aanmaken")}</button></div></form>`;
	}
	async add(e, t) {
		e.preventDefault();
		let n = e.currentTarget, r = new FormData(n), i = ur(String(r.get("names") || ""));
		i.length && await this.change("finance_categories_add", {
			...t || { group_name: String(r.get("group") || "").trim() },
			names: i,
			view: this.view
		}) && (n.reset(), this.told = this.s("Added, in Actual too.", "Toegevoegd, ook in Actual."));
	}
	perPerson(e) {
		let t = this.byPerson;
		if (!t) return E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
		let n = t.people.filter((e) => e.categories.length).sort((e, t) => t.total - e.total), r = t.people.filter((e) => !e.categories.length), i = Math.max(...n.map((e) => e.total), 1);
		return E`<section class="card"><div class="head"><h3>${this.s("For whom we paid", "Voor wie we betaald hebben")}</h3><select class="year" aria-label=${this.s("Year", "Jaar")} @change=${(e) => {
			this.year = e.target.value, this.load();
		}}>${t.years.map((e) => E`<option value=${e} .selected=${P(e === t.year)}>${e}</option>`)}</select></div>
      <p class="muted small">${this.s("Joint payments that have a name. Give one at Transactions or Receipts, with “For whom?”.", "Gezamenlijke uitgaven met een naam. Die geef je bij Transacties of Bonnen, met “Voor wie?”.")}</p>
      ${n.length ? E`<div class="persons">${n.map((e) => E`<details><summary><span class="name">${e.name}</span><b>${this.cents(e.total)}</b><span class="track"><i style=${`width:${Math.max(e.total / i * 100, 1)}%`}></i></span></summary>
        ${e.categories.map((e) => E`<details class="inner"><summary><span class="name">${e.name || this.s("Not sorted yet", "Nog niet ingedeeld")}</span><b>${this.cents(e.total)}</b></summary><ul class="lines">${e.items.map((e) => E`<li><span>${e.text || this.s("Unknown", "Onbekend")}<small class="muted">${this.day(e.date, {
			day: "numeric",
			month: "long"
		})}</small></span><b>${this.cents(e.amount)}</b></li>`)}</ul></details>`)}</details>`)}</div>` : E`<p>${this.s("Nothing has a name in this year yet.", "In dit jaar heeft nog niets een naam.")}</p>`}
      <p class="muted small">${[n.length && r.length ? this.s(`Nothing for ${r.map((e) => e.name).join(", ")} yet.`, `Nog niets voor ${r.map((e) => e.name).join(", ")}.`) : "", this.s(`Without a name: ${this.cents(t.rest)}.`, `Zonder naam: ${this.cents(t.rest)}.`)].filter(Boolean).join(" ")}</p>
      ${t.waiting ? E`<p class="small">${t.waiting === 1 ? this.s("One receipt with a name does not count yet: there is no payment from a joint account that belongs to it.", "Eén bon met een naam telt nog niet mee: er is geen betaling van een gezamenlijke rekening bij gevonden.") : this.s(`${t.waiting} receipts with a name do not count yet: there is no payment from a joint account that belongs to them.`, `${t.waiting} bonnen met een naam tellen nog niet mee: er is geen betaling van een gezamenlijke rekening bij gevonden.`)}</p>` : O}</section>`;
	}
	async copy(e) {
		let t = await this.change("finance_budget_copy", {
			view: this.view,
			month: e
		});
		t && (this.told = t.changed ? this.s(`${t.changed} categories filled in. What was planned already stays.`, `${t.changed} categorieën ingevuld. Wat al gepland was, blijft staan.`) : this.s("There was nothing to take over.", "Er viel niets over te nemen."));
	}
	group(e, t, n) {
		let r = mr(e.categories), i = this.edits && n;
		return E`<section class="card budget"><table><thead><tr><th scope="col">${e.name}</th>${n ? E`<th scope="col">${this.s("Planned", "Gepland")}</th>` : O}<th scope="col" class=${n ? "spent" : ""}>${e.income ? this.s("Received", "Ontvangen") : this.s("Spent", "Uitgegeven")}</th>${n && !e.income ? E`<th scope="col">${this.s("Left", "Over")}</th>` : O}</tr></thead>
      <tbody>${e.categories.map((r) => this.line_(r, e, t, n, i))}</tbody>
      ${e.categories.length > 1 ? E`<tfoot><tr><th scope="row">${this.s("Together", "Samen")}</th>${n ? E`<td>${this.cents(r.budget)}</td>` : O}<td class=${n ? "spent" : ""}>${this.cents(r.total)}</td>${n && !e.income ? E`<td class=${r.left < 0 ? "minus" : ""}>${this.cents(r.left)}</td>` : O}</tr></tfoot>` : O}</table></section>`;
	}
	line_(e, t, n, r, i) {
		let { part: a, over: o } = hr(e), s = n.month.month;
		return E`<tr><th scope="row"><button class="link" @click=${() => this.open({
			month: s,
			category: e.id
		})}>${e.name}</button>${t.income || !r ? O : E`<span class="track" aria-hidden="true"><i class=${o ? "over" : ""} style=${`width:${a * 100}%`}></i></span><small class="muted phone">${this.s("Spent", "Uitgegeven")} ${this.cents(e.total)}</small>`}</th>
      ${r ? E`<td>${e.own === !1 ? "–" : i ? E`<input inputmode="decimal" .value=${fr(e.budget, this.language)} aria-label=${this.s(`Planned for ${e.name}`, `Gepland voor ${e.name}`)} @focus=${(e) => e.target.select()} @keydown=${(e) => {
			e.key === "Enter" && e.target.blur();
		}} @change=${(t) => void this.plan(e, t.target, s)}>` : this.cents(e.budget)}</td>` : O}
      <td class=${r ? "spent" : ""}>${this.cents(e.total)}</td>${r && !t.income ? E`<td class=${e.left < 0 ? "minus" : ""}><b>${this.cents(e.left)}</b></td>` : O}</tr>`;
	}
	async plan(e, t, n) {
		let r = t.value.trim() ? dr(t.value) : 0;
		if (r === void 0) {
			this.problem = this.s("That is not an amount.", "Dat is geen bedrag."), t.value = fr(e.budget, this.language);
			return;
		}
		t.value = fr(r, this.language), r !== e.budget && !await this.change("finance_budget", {
			view: this.view,
			month: n,
			category_id: e.id,
			amount: r
		}) && (t.value = fr(e.budget, this.language));
	}
	static {
		this.styles = [W.shared, o`
    :host { display:grid; gap:16px; } .card { display:grid; align-content:start; gap:14px; min-width:0; padding:20px; border:1px solid var(--line); border-radius:var(--radius,22px); background:var(--surface); box-shadow:var(--shadow); } .center { justify-items:center; text-align:center; padding:44px 20px; } .center>ha-icon { --mdc-icon-size:40px; color:var(--orange); }
    .tabs { display:flex; gap:4px; width:fit-content; max-width:100%; overflow-x:auto; padding:4px; border:1px solid var(--line); border-radius:999px; background:var(--surface); scrollbar-width:none; } .tabs button { flex:none; border:0; background:transparent; color:var(--muted); white-space:nowrap; } .tabs .active { background:var(--orange-soft); color:var(--orange); }
    .split { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; align-items:start; } .wide { grid-column:1 / -1; } .head { display:flex; align-items:center; justify-content:space-between; gap:10px; min-height:32px; } .month h3 { font-size:19px; } h3::first-letter { text-transform:uppercase; } .total { font-size:22px; letter-spacing:-.4px; } .round { width:44px; padding:0; } .badge { display:inline-block; min-width:24px; margin-left:8px; padding:2px 8px; border-radius:999px; background:var(--orange-soft); color:var(--orange); font-size:13px; text-align:center; } .told { font-weight:600; color:var(--green); } .grow { flex:1 1 200px; }
    b,dd,td,.amount { font-variant-numeric:tabular-nums; } .plus { color:var(--green); } .minus { color:var(--error-color,#bb342f); }
    .warning { display:flex; flex-wrap:wrap; align-items:center; gap:12px; padding:14px 18px; border:1px solid var(--error-color,#bb342f); border-radius:18px; background:var(--surface); } .warning p { flex:1 1 220px; } .warning ha-icon { color:var(--error-color,#bb342f); }
    .flow { display:flex; flex-wrap:wrap; gap:10px 28px; } .flow dt { display:flex; align-items:center; gap:7px; font-size:13px; color:var(--muted); } .flow dt i { width:10px; height:10px; border-radius:3px; } .flow dd { font-size:20px; font-weight:700; letter-spacing:-.3px; } i.in { background:var(--green); } i.out { background:var(--orange); }
    .bars { display:flex; align-items:stretch; gap:3px; height:150px; } .bars button { flex:1 1 0; min-width:0; max-width:70px; flex-direction:column; justify-content:flex-end; gap:5px; padding:4px 0; border:0; border-radius:10px; background:transparent; font-weight:500; } .pair { flex:1; display:flex; align-items:flex-end; justify-content:center; gap:2px; width:min(78%,34px); min-height:0; } .pair i { flex:1; min-height:2px; border-radius:4px 4px 1px 1px; opacity:.5; } .bars .active i { opacity:1; } .bars small { font-size:11px; color:var(--muted); } .bars .active small { color:var(--text); font-weight:700; } .bars button:hover { background:var(--soft); }
    .top { justify-content:space-between; } .views { display:flex; gap:4px; padding:4px; border-radius:16px; background:var(--soft); } .views button { border:0; border-radius:12px; background:transparent; color:var(--muted); } .views .active { background:var(--surface); color:var(--text); box-shadow:0 1px 4px rgba(0,0,0,.14); } .lock-now { margin-left:auto; } form.lock { display:flex; gap:10px; width:min(100%,360px); } form.lock input { text-align:center; letter-spacing:3px; } form.ask { display:grid; gap:12px; max-width:420px; } form.ask label { display:grid; gap:6px; font-weight:600; } .note { border-color:var(--orange); } .note ha-icon { color:var(--orange) !important; }
    .views { flex-wrap:wrap; } .choices { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:10px; } .choices button { justify-content:flex-start; align-items:flex-start; gap:12px; padding:14px; border-radius:16px; text-align:left; } .choices small { display:block; margin-top:3px; font-weight:400; font-size:12.5px; } .choices .active { border-color:var(--orange); background:var(--orange-soft); } .choices .active ha-icon { color:var(--orange); }
    .divide { grid-column:1 / -1; display:grid; gap:10px; margin:4px 0 10px; padding:14px 16px; border-radius:16px; background:var(--soft); } .parts { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:10px; } .parts label { display:grid; gap:4px; font-weight:600; font-size:13px; }
    .manage { display:grid; gap:16px; } .manage>li { display:grid; gap:6px; padding-top:14px; border-top:1px solid var(--line); } .manage select { width:auto; } .manage ul { display:grid; gap:6px; } .add input { flex:1 1 180px; width:auto; }
    .year { width:auto; } .persons { display:grid; } details { border-top:1px solid var(--line); } summary { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:6px 12px; align-items:center; min-height:52px; padding:10px 4px; cursor:pointer; list-style:none; border-radius:10px; } summary::-webkit-details-marker { display:none; } summary:hover { background:var(--soft); } .persons>details>summary .name { font-size:16px; font-weight:700; } .persons>details>summary .name::before,.inner>summary .name::before { content:"›"; display:inline-block; width:14px; margin-right:4px; text-align:center; line-height:1; color:var(--muted); } details[open]>summary>.name::before { transform:rotate(90deg); } .inner { margin-left:18px; } .inner>summary { min-height:44px; } .inner .lines { margin:0 0 12px 18px; }
    .accounts,.items { display:grid; grid-template-columns:minmax(0,1fr); } .accounts li+li { border-top:1px solid var(--line); } .accounts button { width:100%; justify-content:flex-start; gap:12px; padding:8px 4px; border:0; border-radius:12px; background:transparent; font-weight:500; text-align:left; } .accounts button:hover,.kinds button:hover { background:var(--soft); } .accounts span { flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .accounts ha-icon { color:var(--muted); } .foot p { flex:1 1 220px; } a.text { display:inline-flex; align-items:center; gap:7px; min-height:44px; padding:8px 10px; color:var(--muted); font-weight:650; text-decoration:none; border-radius:999px; } a.text:focus-visible { outline:3px solid var(--orange); outline-offset:2px; }
    .kinds { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr)); gap:4px 28px; } .kinds button { width:100%; display:grid; grid-template-columns:minmax(0,1fr) auto; gap:5px 12px; padding:8px 6px; border:0; border-radius:12px; background:transparent; font-weight:500; text-align:left; } .kinds .name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .kinds small { margin-left:8px; font-weight:400; font-size:12px; }
    .track { position:relative; display:block; grid-column:1 / -1; height:7px; border-radius:4px; background:color-mix(in srgb,var(--line) 60%,transparent); } .track i { display:block; height:100%; border-radius:4px; background:var(--orange); } .track .over { background:var(--error-color,#bb342f); } .track .none { background:var(--muted); } .track em { position:absolute; top:-3px; bottom:-3px; width:2px; margin-left:-1px; background:var(--text); } .legend { display:flex; align-items:center; gap:8px; } .legend em { width:2px; height:13px; background:var(--text); }
    .filters { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; } .filters input { grid-column:1 / -1; } select { text-overflow:ellipsis; }
    .date { padding:16px 0 4px; font-size:13px; font-weight:700; color:var(--muted); } .date::first-letter { text-transform:uppercase; } .item { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(200px,360px); align-items:center; gap:4px 16px; min-height:56px; padding:7px 0; border-top:1px solid var(--line); } .date+.item,.item:first-child { border-top:0; } .who { display:grid; min-width:0; } .who b,.who small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .who small { font-size:12.5px; } .sort { display:flex; align-items:center; justify-content:flex-end; gap:6px; min-width:0; } .sort select { flex:1; min-width:0; } .sort select.for { flex:0 1 128px; min-height:44px; } .sort .empty { border-color:var(--orange); } .receipt-button { flex:none; } .chip { padding:5px 12px; border-radius:999px; background:var(--soft); font-size:13px; }
    .lines { grid-column:1 / -1; display:grid; gap:8px; padding:6px 0 12px 16px; border-left:3px solid var(--line); font-size:13.5px; } .lines li { display:flex; justify-content:space-between; gap:14px; max-width:560px; } .lines small { display:block; font-size:12px; }
    .ask { padding:12px 16px; border-radius:16px; background:var(--orange-soft); } .ask p { flex:1 1 220px; font-weight:600; } .ask small { display:block; font-weight:400; }
    table { width:100%; border-collapse:collapse; table-layout:fixed; } th,td { padding:8px 0 8px 12px; text-align:right; } th:first-child { padding-left:0; text-align:left; width:38%; } thead th { font-size:12.5px; color:var(--muted); font-weight:600; } thead th:first-child { font-size:17px; color:var(--text); font-weight:700; } tbody tr,tfoot tr { border-top:1px solid var(--line); } tbody th { font-weight:500; } tfoot { font-weight:700; } .link { min-height:32px; max-width:100%; padding:0; border:0; border-radius:6px; background:transparent; font-weight:600; text-align:left; } .link:hover { text-decoration:underline; } .budget .track { margin:4px 0 2px; max-width:320px; } .budget .track i { background:var(--green); } .budget .track .over { background:var(--error-color,#bb342f); } td input { max-width:130px; text-align:right; } .phone { display:none; }
    @media (max-width: 900px) { .split { grid-template-columns:minmax(0,1fr); } }
    @media (max-width: 640px) { .card { padding:16px; } .filters { grid-template-columns:repeat(2,minmax(0,1fr)); } .filters select:last-child { grid-column:1 / -1; } .tabs { width:100%; } .tabs button { flex:1 0 auto; padding:8px 11px; } .tabs ha-icon { display:none; } .item { grid-template-columns:minmax(0,1fr) auto; padding:10px 0; } .sort { grid-column:1 / -1; justify-content:flex-start; } .spent { display:none; } .phone { display:block; font-weight:400; font-size:12px; } th:first-child { width:44%; } td input { padding:9px 10px; } .flow dd { font-size:18px; } }
  `];
	}
};
H([M({ attribute: !1 })], Z.prototype, "lists", void 0), H([M({ type: Boolean })], Z.prototype, "canAdd", void 0), H([M()], Z.prototype, "start", void 0), H([M({ type: Boolean })], Z.prototype, "analysis", void 0), H([N()], Z.prototype, "tab", void 0), H([N()], Z.prototype, "view", void 0), H([N()], Z.prototype, "data", void 0), H([N()], Z.prototype, "month", void 0), H([N()], Z.prototype, "filters", void 0), H([N()], Z.prototype, "items", void 0), H([N()], Z.prototype, "loose", void 0), H([N()], Z.prototype, "count", void 0), H([N()], Z.prototype, "total", void 0), H([N()], Z.prototype, "shown", void 0), H([N()], Z.prototype, "receipts", void 0), H([N()], Z.prototype, "sorted", void 0), H([N()], Z.prototype, "named", void 0), H([N()], Z.prototype, "dividing", void 0), H([N()], Z.prototype, "byPerson", void 0), H([N()], Z.prototype, "year", void 0), H([N()], Z.prototype, "managing", void 0), H([N()], Z.prototype, "told", void 0);
var Qr = class extends Zr {
	constructor() {
		super(), this.asking = !1, this.leaving = !1, this.certificate = "", this.budgets = [], this.about = ["finance"];
	}
	async load() {
		try {
			[this.actual, this.owners] = await Promise.all([this.call("actual_state"), this.call("finance_access")]);
		} catch (e) {
			this.problem = this.why(e);
		}
	}
	async give(e, t, n, r) {
		this.busy = !0, this.problem = "";
		try {
			await this.call("finance_owner", {
				account_id: e,
				owner: t
			});
		} catch (e) {
			this.problem = this.why(e), n.value = r;
		} finally {
			await this.load(), this.busy = !1;
		}
	}
	async reset(e) {
		this.busy = !0, this.problem = "";
		try {
			await this.call("finance_code_reset", { person_id: e });
		} catch (e) {
			this.problem = this.why(e);
		} finally {
			await this.load(), this.busy = !1;
		}
	}
	whose(e) {
		let t = e.me, n = (t) => e.people.find((e) => e.id === t)?.name || this.s("somebody else", "iemand anders");
		return E`<h4>${this.s("Whose account is it?", "Van wie is welke rekening?")}</h4><p class="muted small">${this.s("Joint accounts are for everybody who may see Finance. An account of one person gets a button with that name, and that person decides who can open it.", "Gezamenlijke rekeningen ziet iedereen die Financiën mag zien. Een rekening van één persoon krijgt een knop met die naam, en die persoon bepaalt zelf wie hem kan openen.")}</p>
      <ul class="owners">${e.accounts.map((r) => {
			let i = !!r.owner && r.owner !== "family" && r.owner !== t;
			return E`<li><span>${r.name}${r.closed ? E` <small class="muted">${this.s("closed", "gesloten")}</small>` : O}</span>${i ? E`<span class="muted">${this.s(`Of ${n(r.owner)}`, `Van ${n(r.owner)}`)}</span>` : E`<select class=${r.owner ? "" : "empty"} aria-label=${this.s(`Owner of ${r.name}`, `Van wie is ${r.name}`)} ?disabled=${this.busy} @change=${(e) => void this.give(r.id, e.target.value, e.target, r.owner || "")}>${r.owner ? O : E`<option value="" selected disabled>${this.s("Choose", "Kies")}</option>`}<option value="family" .selected=${P(r.owner === "family")}>${this.s("Together", "Gezamenlijk")}</option>${e.people.map((e) => E`<option value=${e.id} .selected=${P(r.owner === e.id)}>${e.name}</option>`)}</select>`}</li>`;
		})}</ul>
      ${e.people.length ? O : E`<p class="muted small">${this.s("To choose a person, link that family member to a Home Assistant user first, above.", "Om een persoon te kunnen kiezen, koppel je dat gezinslid eerst aan een Home Assistant-gebruiker, hierboven.")}</p>`}
      ${e.admin ? e.people.filter((e) => e.code && e.id !== t).map((e) => E`<div class="row"><p class="muted small grow">${this.s(`${e.name} has a code. Forgotten? Then remove it; the accounts stay only for ${e.name}.`, `${e.name} heeft een code. Vergeten? Dan kun je hem wissen; de rekeningen blijven alleen voor ${e.name}.`)}</p><button class="text" ?disabled=${this.busy} @click=${() => void this.reset(e.id)}>${this.s("Remove code", "Code wissen")}</button></div>`) : O}`;
	}
	pageCode(e) {
		let t = e.page_open;
		return E`<h4>${this.s("Code for the page", "Code voor de pagina")}</h4><p class="muted small">${e.page_code ? this.s("Finance and the receipts open only with the code. Who is signed in as an administrator of Home Assistant does not need it.", "Financiën en de bonnen gaan alleen open met de code. Wie als beheerder van Home Assistant is ingelogd, heeft hem niet nodig.") : this.s("Optional: ask a PIN or password before Finance and the receipts open. It is the same for everybody, and administrators of Home Assistant do not need it.", "Naar keuze: vraag een pincode of wachtwoord voordat Financiën en de bonnen opengaan. Die is voor iedereen hetzelfde, en beheerders van Home Assistant hebben hem niet nodig.")}</p>
      ${this.setting === "page" ? this.codeForm("page") : t ? E`<div class="row"><button @click=${() => {
			this.setting = "page", this.problem = "";
		}}><ha-icon icon="mdi:lock-outline"></ha-icon>${e.page_code ? this.s("Change", "Wijzigen") : this.s("Set a code", "Code instellen")}</button>${e.page_code ? E`<button class="text" ?disabled=${this.busy} @click=${() => void this.setCode("page", null)}>${this.s("Remove", "Verwijderen")}</button>` : O}</div>` : E`<p class="muted small">${this.s("Only an administrator of Home Assistant can change it here.", "Alleen een beheerder van Home Assistant kan hem hier wijzigen.")}</p>`}`;
	}
	async run(e, t = {}) {
		this.busy = !0, this.problem = "";
		try {
			let n = await this.call(e, t);
			return n.certificate || (this.actual = n), n;
		} catch (e) {
			this.problem = this.why(e), await this.load();
			return;
		} finally {
			this.busy = !1;
		}
	}
	async connect(e) {
		e.preventDefault();
		let t = e.currentTarget, n = new FormData(t), r = String(n.get("address") || "").trim(), i = String(n.get("password") || "");
		if (!r || !i) return;
		let a = await this.run("actual_connect", {
			address: r,
			password: i,
			...this.certificate ? { trust: this.certificate } : {}
		});
		if (a?.certificate) {
			this.certificate = a.certificate;
			return;
		}
		a && (this.certificate = "", this.budgets = a.budgets || [], this.budgets.length || (this.asking = !1));
	}
	render() {
		let e = this.actual;
		if (!e) return this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : E`<p class="muted" role="status">${this.s("Loading…", "Laden…")}</p>`;
		let t = e.connected && [
			"actual_login",
			"actual_certificate",
			"actual_budget",
			"actual_address"
		].includes(e.problem || "");
		return E`<div class="stack"><p class="muted">${this.s("Shows your budget, accounts and transactions from Actual on the page Finance. Everything stays in Actual; this is a second door to it.", "Toont je budget, rekeningen en transacties uit Actual op de pagina Financiën. Alles blijft in Actual staan; dit is een tweede deur ernaartoe.")}</p>
      ${this.problem ? E`<p class="problem" role="alert">${this.problem}</p>` : O}
      ${e.connected ? E`<p class="ok"><ha-icon icon=${e.problem ? "mdi:alert-circle-outline" : "mdi:check-circle"}></ha-icon>${e.problem ? e.problem === "actual_login" ? this.s("Actual asks to sign in again.", "Actual vraagt om opnieuw in te loggen.") : _r(e.problem, this.s) : this.s(`Connected with ${e.budget}`, `Gekoppeld met ${e.budget}`)}</p>` : O}
      ${e.connected && e.bank.possible && e.edit ? E`<label class="switch"><input type="checkbox" .checked=${e.bank.auto} ?disabled=${this.busy} @change=${(e) => void this.run("actual_bank", { auto: e.target.checked })}><span>${this.s("Ask the bank for new transactions by itself, three times a day", "Nieuwe transacties vanzelf bij de bank ophalen, drie keer per dag")}<small class="muted">${this.s("Otherwise you do it with the button on the page, or in Actual.", "Anders doe je het met de knop op de pagina, of in Actual.")}</small></span></label>` : O}
      ${e.edit ? E`<div class="row">${e.connected ? E`<button @click=${() => this.dispatchEvent(new CustomEvent("finance"))}>${this.s("To Finance", "Naar Financiën")}</button>` : O}
        ${!this.asking && (!e.connected || t) ? E`<button class="primary" @click=${() => {
			this.asking = !0, this.problem = "";
		}}>${e.connected ? this.s("Connect again", "Opnieuw koppelen") : this.s("Connect", "Koppelen")}</button>` : O}
        ${e.connected && !this.leaving ? E`<button class="text" @click=${() => {
			this.leaving = !0;
		}}>${this.s("Disconnect", "Ontkoppelen")}</button>` : O}</div>` : E`<p class="muted small">${this.s("A parent can connect this.", "Een ouder kan dit koppelen.")}</p>`}
      ${this.leaving ? E`<div class="ask"><p>${this.s("The page Finance becomes empty. In Actual nothing changes.", "De pagina Financiën wordt leeg. In Actual verandert er niets.")}</p><div class="row"><button ?disabled=${this.busy} @click=${async () => {
			await this.run("actual_disconnect"), this.leaving = !1;
		}}>${this.s("Disconnect", "Ontkoppelen")}</button><button class="text" @click=${() => {
			this.leaving = !1;
		}}>${this.s("Cancel", "Annuleren")}</button></div></div>` : O}
      ${this.asking && e.edit ? this.budgets.length ? this.choice() : this.form(e) : O}
      ${this.owners && e.edit && e.connected && this.owners.accounts.length ? this.whose(this.owners) : O}
      ${this.owners && e.edit ? this.pageCode(this.owners) : O}</div>`;
	}
	choice() {
		return E`<div class="ask"><h4>${this.s("Which budget is it?", "Welk budget is het?")}</h4><div class="row">${this.budgets.map((e) => E`<button ?disabled=${this.busy || e.locked} @click=${async () => {
			await this.run("actual_choose", { budget_id: e.id }) && (this.budgets = [], this.asking = !1);
		}}>${e.name}${e.locked ? ` (${this.s("encrypted", "versleuteld")})` : ""}</button>`)}</div></div>`;
	}
	form(e) {
		return E`<form class="ask" @submit=${(e) => void this.connect(e)}>
      <label>${this.s("Address of Actual", "Adres van Actual")}<input name="address" autocomplete="off" spellcheck="false" inputmode="url" .defaultValue=${e.address || e.suggestion || ""} @input=${() => {
			this.certificate = "";
		}} required></label>
      <p class="muted small">${this.s("The address where you open Actual in a browser. The page in the sidebar of Home Assistant does not count.", "Het adres waarmee je Actual in een browser opent. De pagina in de zijbalk van Home Assistant telt niet.")}</p>
      <label>${this.s("Password of Actual", "Wachtwoord van Actual")}<input name="password" type="password" autocomplete="off" required></label>
      <p class="muted small">${this.s("The password is used once to sign in and is not kept. What is kept is a key that Actual gives.", "Het wachtwoord wordt één keer gebruikt om in te loggen en niet bewaard. Wel bewaard wordt een sleutel die Actual geeft.")}</p>
      ${this.certificate ? E`<div class="trust" role="alert"><b>${this.s("This server has a certificate that was made at home.", "Deze server heeft een zelfgemaakt certificaat.")}</b><p class="small">${this.s("That is normal when you made it yourself. From now on only this certificate is accepted. Its fingerprint begins with", "Dat is normaal als je het zelf hebt gemaakt. Vanaf nu wordt alleen dit certificaat geaccepteerd. De vingerafdruk begint met")} <code>${this.certificate.slice(0, 16).toUpperCase().replace(/(..)(?=.)/g, "$1:")}</code></p></div>` : O}
      <div class="row"><button class="primary" ?disabled=${this.busy}>${this.busy ? this.s("Connecting…", "Koppelen…") : this.certificate ? this.s("Trust it and connect", "Vertrouwen en koppelen") : this.s("Connect", "Koppelen")}</button><button type="button" class="text" @click=${() => {
			this.asking = !1, this.certificate = "", this.problem = "";
		}}>${this.s("Cancel", "Annuleren")}</button></div>
      ${this.busy ? E`<p class="status" role="status"><span class="spin"></span>${this.s("The first time takes a minute, because something is installed.", "De eerste keer duurt een minuutje, omdat er iets wordt geïnstalleerd.")}</p>` : O}</form>`;
	}
	static {
		this.styles = [W.shared, o`
    .stack { display:grid; gap:12px; } h4 { padding-top:12px; border-top:1px solid var(--line); font-size:15px; } .ask h4 { padding:0; border:0; } .owners { display:grid; gap:8px; } .owners li { display:grid; grid-template-columns:minmax(0,1fr) minmax(130px,auto); align-items:center; gap:10px; min-height:44px; font-weight:600; } .owners li>.muted { font-weight:400; } .owners .empty { border-color:var(--orange); } .grow { flex:1 1 200px; } .ok { display:flex; align-items:center; gap:8px; font-weight:600; } .ok ha-icon { color:var(--green); } .ask { display:grid; gap:12px; padding:16px; border:1px solid var(--line); border-radius:16px; background:var(--soft); } label { display:grid; gap:6px; font-weight:600; } .switch { grid-template-columns:auto 1fr; align-items:center; gap:12px; font-weight:500; cursor:pointer; } .switch input { width:22px; min-height:22px; height:22px; accent-color:var(--orange); } .switch small { display:block; } .trust { padding:12px 14px; border:1px solid var(--orange); border-radius:12px; background:var(--surface); } code { overflow-wrap:anywhere; }
  `];
	}
};
H([N()], Qr.prototype, "actual", void 0), H([N()], Qr.prototype, "owners", void 0), H([N()], Qr.prototype, "asking", void 0), H([N()], Qr.prototype, "leaving", void 0), H([N()], Qr.prototype, "certificate", void 0), H([N()], Qr.prototype, "budgets", void 0), customElements.get("family-organizer-finance") || customElements.define("family-organizer-finance", Z), customElements.get("family-organizer-actual-setup") || customElements.define("family-organizer-actual-setup", Qr);
//#endregion
//#region src/cards.ts
var $r = [
	"people",
	"settings",
	"calendar",
	"groceries",
	"chores"
], ei = class e {
	constructor() {
		this.data = {}, this.error = "", this.cards = /* @__PURE__ */ new Map(), this.loading = /* @__PURE__ */ new Map();
	}
	static {
		this.all = /* @__PURE__ */ new WeakMap();
	}
	static for(t) {
		let n = e.all.get(t.connection);
		return n || e.all.set(t.connection, n = new e()), n.hass = t, n;
	}
	add(e, t) {
		this.cards.set(e, new Set(t)), this.unsubscribe ??= this.hass.connection.subscribeMessage((e) => {
			let t = $r.includes(e?.resource) ? [e.resource] : $r;
			for (let e of t) this.wanted(e) && this.load(e);
		}, { type: "family_organizer/subscribe" }).catch((e) => (this.fail(e), this.unsubscribe = void 0, () => {}));
		for (let e of t) this.data[e] || this.load(e);
	}
	remove(e) {
		this.cards.delete(e), !this.cards.size && (this.unsubscribe?.then((e) => e()), this.unsubscribe = void 0, this.data = {});
	}
	wanted(e) {
		return [...this.cards.values()].some((t) => t.has(e));
	}
	fail(e) {
		this.error = String(e?.message || e), this.cards.forEach((e, t) => t());
	}
	load(e) {
		let t = this.hass.callWS({
			type: "family_organizer/list",
			resource: e
		}).then((n) => {
			this.loading.get(e) === t && (this.data = {
				...this.data,
				[e]: n
			}, this.error = "", this.cards.forEach((e, t) => t()));
		}).catch((e) => this.fail(e));
		return this.loading.set(e, t), t;
	}
}, ti = class extends j {
	constructor(...e) {
		super(...e), this.config = {}, this.refresh = () => this.requestUpdate();
	}
	static {
		this.resources = [];
	}
	setConfig(e) {
		this.config = { ...e }, this.requestUpdate();
	}
	set hass(e) {
		let t = !this.shared;
		this.shared = ei.for(e), t && this.isConnected && this.shared.add(this.refresh, this.resources);
	}
	get resources() {
		return [
			"people",
			"settings",
			...this.constructor.resources
		];
	}
	connectedCallback() {
		super.connectedCallback(), this.shared?.add(this.refresh, this.resources), this.clock = window.setInterval(this.refresh, 6e4);
	}
	disconnectedCallback() {
		this.shared?.remove(this.refresh), window.clearInterval(this.clock), super.disconnectedCallback();
	}
	getCardSize() {
		return 3;
	}
	static getConfigElement() {
		return document.createElement("family-organizer-card-editor");
	}
	get data() {
		return this.shared?.data || {};
	}
	get settings() {
		return this.data.settings || {};
	}
	get people() {
		return this.data.people?.items || [];
	}
	get dutch() {
		return this.settings.language === "nl";
	}
	s(e, t) {
		return this.dutch ? t : e;
	}
	get locale() {
		return et(this.settings.language || this.shared?.hass.locale?.language);
	}
	person(e) {
		return this.people.find((t) => t.id === e);
	}
	color(e) {
		return /^#[0-9a-f]{3,8}$/i.test(e || "") ? e : "#64748b";
	}
	dayName(e) {
		let t = F(/* @__PURE__ */ new Date());
		return e === t ? this.s("Today", "Vandaag") : e === L(t, 1) ? this.s("Tomorrow", "Morgen") : I(e).toLocaleDateString(this.locale, {
			weekday: "long",
			day: "numeric",
			month: "short"
		});
	}
	time(e) {
		return new Date(e).toLocaleTimeString(this.locale, {
			hour: "numeric",
			minute: "2-digit",
			hour12: this.settings.time_format === "12"
		});
	}
	days(e) {
		return Array.from({ length: Math.min(14, Math.max(1, Number(this.config.days) || e)) }, (e, t) => L(F(/* @__PURE__ */ new Date()), t));
	}
	dots(e = []) {
		return e.map((e) => this.person(e)).filter(Boolean).map((e) => E`<span class="dot" style=${`background:${this.color(e.color)}`} title=${e.name}>${e.initials || e.name?.[0] || ""}</span>`);
	}
	async call(e) {
		try {
			await this.shared.hass.callWS(e), this.shared.error = "", await this.shared.load("chores");
		} catch (e) {
			this.shared.error = String(e?.message || e), this.requestUpdate();
		}
	}
	open(e) {
		history.pushState(null, "", `/family-organizer#fo/${e}`), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } }));
	}
	card(e, t, n) {
		let r = this.resources.every((e) => this.data[e]);
		return E`<ha-card><button class="title" @click=${() => this.open(t)}>${this.config.title || e}</button>
      ${this.shared?.error ? E`<p class="error" role="alert">${this.shared.error}</p>` : O}
      ${r ? n() : this.shared?.error ? O : E`<p class="muted">…</p>`}</ha-card>`;
	}
	static {
		this.styles = o`
    ha-card { padding:16px; display:block; }
    .title { all:unset; cursor:pointer; display:block; width:100%; font-size:1.2em; font-weight:500; margin-bottom:10px; color:var(--primary-text-color); }
    .title:focus-visible { outline:2px solid var(--primary-color, #03a9f4); }
    h4 { margin:12px 0 4px; font-size:.8em; font-weight:600; color:var(--secondary-text-color); text-transform:uppercase; letter-spacing:.04em; }
    h4:first-of-type { margin-top:0; }
    .row { display:flex; align-items:center; gap:10px; min-height:36px; padding:4px 0; }
    .row .main { flex:1; min-width:0; overflow-wrap:anywhere; }
    .row small, .muted { color:var(--secondary-text-color); }
    .when { flex:0 0 84px; color:var(--secondary-text-color); font-variant-numeric:tabular-nums; }
    .bar { align-self:stretch; width:4px; border-radius:2px; }
    .dot { display:inline-grid; place-items:center; width:24px; height:24px; border-radius:50%; color:#fff; font-size:10px; font-weight:600; margin-left:2px; }
    .check { min-width:44px; min-height:44px; border-radius:50%; border:2px solid var(--primary-color, #03a9f4); background:none; color:var(--primary-color, #03a9f4); font-size:20px; cursor:pointer; }
    .check.done { background:var(--primary-color, #03a9f4); color:var(--text-primary-color, #fff); }
    .check:disabled { opacity:.5; cursor:default; }
    .done-text { text-decoration:line-through; color:var(--secondary-text-color); }
    .error { color:var(--error-color, #b91c1c); }
    p { margin:4px 0; }`;
	}
}, ni = class extends ti {
	static {
		this.resources = ["calendar"];
	}
	render() {
		return this.card(this.s("Family calendar", "Gezinsagenda"), "calendar", () => {
			let e = this.days(1), t = Et(this.data.calendar.items || [], e[0], e.at(-1)).filter((e) => !this.config.person || !(e.person_ids || []).length || e.person_ids.includes(this.config.person));
			return E`${e.map((n) => {
				let r = z(t, n);
				return !r.length && n !== e[0] ? O : E`${e.length > 1 ? E`<h4>${this.dayName(n)}</h4>` : O}${r.length ? r.map((e) => {
					let t = (this.data.calendar.categories || []).find((t) => t.id === e.category && t.id !== "other")?.color || this.person(e.person_ids?.[0])?.color || (this.data.calendar.sources || []).find((t) => t.id === e.source_id)?.color, n = !e.all_day && new Date(e.occurrence_end) < /* @__PURE__ */ new Date();
					return E`<div class="row"><span class="bar" style=${`background:${this.color(t)}`}></span><span class="when">${e.all_day ? this.s("All day", "Hele dag") : this.time(e.occurrence_start)}</span><span class=${`main ${n ? "muted" : ""}`}>${e.title}${e.location ? E`<br><small>${e.location}</small>` : O}</span><span>${this.dots(e.person_ids)}</span></div>`;
				}) : E`<p class="muted">${this.s("Nothing planned.", "Niets gepland.")}</p>`}`;
			})}`;
		});
	}
}, ri = class extends ti {
	static {
		this.resources = ["calendar"];
	}
	getCardSize() {
		return 8;
	}
	getGridOptions() {
		return {
			columns: 12,
			rows: "auto",
			min_columns: 6,
			min_rows: 3
		};
	}
	avatar(e) {
		let t = this.person(e), n = t?.profile_picture || t?.avatar_url;
		return t ? n ? E`<img class="avatar" src=${n} alt=${t.name} title=${t.name} style=${`--person-color:${this.color(t.color)}`} loading="lazy" referrerpolicy="no-referrer">` : E`<span class="avatar" title=${t.name} style=${`--person-color:${this.color(t.color)}`}>${t.initials || t.name?.[0] || "?"}</span>` : O;
	}
	render() {
		return this.card(this.s("Family calendar", "Gezinsagenda"), "calendar", () => {
			let e = this.days(14), t = /* @__PURE__ */ new Date(), n = this.data.calendar, r = Dt(n.categories, (e, t) => this.s(e, t)), i = Et(n.items || [], e[0], e.at(-1)).filter((e) => !this.config.person || !(e.person_ids || []).length || e.person_ids.includes(this.config.person)), a = this.settings.calendar_list_mode === "all";
			return E`<div class="list" tabindex="0" role="region" aria-label=${this.s("Events", "Afspraken")}>${e.map((e, o) => {
				let s = z(i, e), c = I(e);
				return !s.length && o && !a ? O : E`<section><h3 class=${o ? "" : "today"}><span>${o < 2 ? this.dayName(e) : c.toLocaleDateString(this.locale, { weekday: "long" })}</span><small>${c.toLocaleDateString(this.locale, {
					day: "numeric",
					month: "long"
				})}</small></h3>
          ${s.length ? s.map((e) => {
					let i = r.find((t) => t.id === (e.category || "other")) || r.at(-1), a = this.person(e.person_ids?.[0])?.color || (n.sources || []).find((t) => t.id === e.source_id)?.color, o = i.id === "other" && a || i.color;
					return E`<button class=${`event ${!e.all_day && new Date(e.occurrence_end) < t ? "past" : ""}`} style=${`--event-color:${this.color(o)}`} @click=${() => this.open("calendar")}>
              <span class="time">${e.all_day ? this.s("All day", "Hele dag") : E`${this.time(e.occurrence_start)}<small>${this.time(e.occurrence_end)}</small>`}</span>
              <span class="icon" aria-hidden="true">${i.icon}</span>
              <span class="copy"><strong>${e.title}</strong>${e.location ? E`<small>${e.location}</small>` : O}</span>
              <span class="people">${(e.person_ids || []).map((e) => this.avatar(e))}</span></button>`;
				}) : E`<p class="muted">${this.s("Nothing planned.", "Niets gepland.")}</p>`}</section>`;
			})}</div>`;
		});
	}
	static {
		this.styles = [ti.styles, o`
    :host { display:block; height:100%; }
    ha-card { display:flex; flex-direction:column; height:100%; box-sizing:border-box; padding:0; overflow:hidden; }
    .title { box-sizing:border-box; padding:16px 16px 12px; margin:0; }
    ha-card>p { padding:0 16px 12px; }
    .list { flex:1 1 auto; min-height:0; overflow-y:auto; container-type:inline-size; }
    h3 { position:sticky; top:0; z-index:1; display:flex; justify-content:space-between; align-items:baseline; gap:12px; margin:0; padding:8px 16px; font-size:1.05em; font-weight:600; background:var(--secondary-background-color, #f1f1f1); color:var(--primary-text-color); }
    h3 span::first-letter { text-transform:uppercase; }
    h3.today span { color:var(--primary-color, #03a9f4); }
    h3 small { font-weight:400; color:var(--secondary-text-color); }
    section p { padding:8px 16px; }
    .event { all:unset; box-sizing:border-box; cursor:pointer; display:flex; align-items:center; gap:12px; width:100%; min-height:52px; padding:8px 16px; color:var(--primary-text-color); border-top:1px solid var(--divider-color, #e0e0e0); }
    h3 + .event { border-top:0; }
    .event:hover { background:var(--secondary-background-color, #f1f1f1); }
    .event:focus-visible, .list:focus-visible { outline:2px solid var(--primary-color, #03a9f4); outline-offset:-2px; }
    .past { opacity:.55; }
    .time { flex:0 0 58px; font-variant-numeric:tabular-nums; }
    .event small { display:block; color:var(--secondary-text-color); }
    .icon { flex:0 0 32px; height:32px; display:grid; place-items:center; border-radius:10px; background:var(--event-color); font-size:17px; }
    .copy { flex:1; min-width:0; overflow-wrap:anywhere; }
    .copy strong { font-weight:600; }
    .people { display:flex; gap:6px; }
    .avatar { width:26px; height:26px; box-sizing:border-box; display:grid; place-items:center; border-radius:50%; object-fit:cover; border:2px solid var(--person-color); background:var(--person-color); color:#fff; font-size:10px; font-weight:600; }
    @container (max-width:380px) {
      .event { gap:8px; padding:8px 12px; }
      .time { flex-basis:46px; }
      .people { gap:0; }
      .avatar + .avatar { margin-left:-10px; }
    }`];
	}
}, ii = class extends ti {
	static {
		this.resources = ["groceries"];
	}
	render() {
		let e = {
			breakfast: ["Breakfast", "Ontbijt"],
			lunch: ["Lunch", "Lunch"],
			dinner: ["Dinner", "Avondeten"]
		};
		return this.card(this.s("What’s for dinner?", "Wat eten we?"), "recipes", () => {
			let t = this.days(3), n = this.data.groceries.meal_slots || [], r = this.settings.meal_slots || ["dinner"];
			return E`${t.map((i) => {
				let a = r.flatMap((e) => n.filter((t) => t.day === i && (t.slot || t.meal) === e).map((t) => ({
					slot: e,
					meal: t
				})));
				return E`${t.length > 1 ? E`<h4>${this.dayName(i)}</h4>` : O}${a.length ? a.map(({ slot: t, meal: n }) => E`<div class="row"><span class="when">${this.s(...e[t] || [t, t])}</span><span class="main">${n.title}</span></div>`) : E`<p class="muted">${this.s("Not planned yet.", "Nog niets gepland.")}</p>`}`;
			})}`;
		});
	}
}, ai = class extends ti {
	constructor(...e) {
		super(...e), this.busy = "";
	}
	static {
		this.resources = ["chores"];
	}
	async toggle(e, t, n) {
		if (this.busy) return;
		this.busy = e.id, this.requestUpdate();
		let r = this.config.person || _t(e) || void 0;
		await this.call(t ? {
			type: "family_organizer/uncomplete_chore",
			chore_id: e.id,
			day: n
		} : {
			type: "family_organizer/complete_chore",
			chore_id: e.id,
			...r ? { person_id: r } : {}
		}), this.busy = "", this.requestUpdate();
	}
	render() {
		let e = this.person(this.config.person);
		return this.card(e ? `${this.s("Chores for", "Taakjes van")} ${e.name}` : this.s("Chores", "Taakjes"), "chores", () => {
			let t = F(/* @__PURE__ */ new Date()), n = this.data.chores.completions || [], r = (this.data.chores.items || []).filter((e) => ht(e, t, !!this.settings.chores_paused)).map((e) => ({
				chore: e,
				completion: yt(e, t, n)
			})).filter(({ chore: t, completion: n }) => !e || (n ? n.person_id === e.id : t.is_free || vt(t, e.id))).sort((e, t) => Number(!!e.completion) - Number(!!t.completion)), i = e ? n.filter((t) => t.person_id === e.id).reduce((e, t) => e + Number(t.points || 0), 0) : 0;
			return E`${e ? E`<p class="muted">🪙 ${Math.floor(Math.max(0, i) / 5)} · 🏆 ${Math.max(0, i) % 5}</p>` : O}
        ${r.length ? r.map(({ chore: n, completion: r }) => {
				let i = !e && !r && !_t(n);
				return E`<div class="row"><span class=${`main ${r ? "done-text" : ""}`}>${n.title}<br><small>${n.points || 0} ${this.s("pts", "ptn")}${n.due_time ? ` · ${this.s("before", "vóór")} ${n.due_time}` : ""}${n.is_free && !r ? ` · ${this.s("for anyone", "voor iedereen")}` : ""}</small></span>
            ${e ? O : this.dots(r ? [r.person_id] : n.rotate ? [_t(n)] : gt(n))}
            <button class=${`check ${r ? "done" : ""}`} ?disabled=${!!this.busy || i} title=${i ? this.s("Open the organizer to choose who did it", "Open de organizer om te kiezen wie het deed") : ""} aria-pressed=${!!r} aria-label=${`${r ? this.s("Undo", "Ongedaan maken") : this.s("Check off", "Afvinken")}: ${n.title}`} @click=${() => void this.toggle(n, !!r, t)}>✓</button></div>`;
			}) : E`<p class="muted">${this.s("Nothing to do today.", "Niets te doen vandaag.")}</p>`}`;
		});
	}
}, oi = class extends j {
	constructor(...e) {
		super(...e), this.config = {}, this.people = [], this.dutch = !1, this.loaded = !1;
	}
	setConfig(e) {
		this.config = { ...e }, this.requestUpdate();
	}
	set hass(e) {
		this.dutch = String(e.locale?.language || e.language || "").startsWith("nl"), !this.loaded && (this.loaded = !0, e.callWS({
			type: "family_organizer/list",
			resource: "people"
		}).then((e) => {
			this.people = e.items || [], this.requestUpdate();
		}).catch(() => {
			this.loaded = !1;
		}));
	}
	change(e, t) {
		let n = {
			...this.config,
			[e]: t
		};
		(t === "" || t === 0) && delete n[e], this.config = n, this.requestUpdate(), this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: n },
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = String(this.config.type || ""), t = (e, t) => this.dutch ? t : e;
		return E`<label>${t("Title (optional)", "Titel (optioneel)")}<input .value=${this.config.title || ""} @change=${(e) => this.change("title", e.target.value.trim())}></label>
      ${e.endsWith("meals") ? O : E`<label>${t("Family member", "Familielid")}<select @change=${(e) => this.change("person", e.target.value)}><option value="">${t("Everyone", "Iedereen")}</option>${this.people.map((e) => E`<option value=${e.id} ?selected=${e.id === this.config.person}>${e.name}</option>`)}</select></label>`}
      ${e.endsWith("chores") ? O : E`<label>${t("Number of days", "Aantal dagen")}<input type="number" min="1" max="14" .value=${String(this.config.days || (e.endsWith("list") ? 14 : e.endsWith("meals") ? 3 : 1))} @change=${(e) => this.change("days", Number(e.target.value))}></label>`}`;
	}
	static {
		this.styles = o`:host { display:grid; gap:14px; } label { display:grid; gap:5px; } input, select { font:inherit; padding:10px; border-radius:6px; border:1px solid var(--divider-color, #ccc); background:var(--card-background-color, #fff); color:var(--primary-text-color, #111); }`;
	}
}, si = [
	[
		"family-organizer-today",
		ni,
		"Family Organizer: calendar",
		"Events of today or the coming days, for everyone or one person."
	],
	[
		"family-organizer-list",
		ri,
		"Family Organizer: calendar list",
		"The list view of the calendar, for everyone or one person."
	],
	[
		"family-organizer-meals",
		ii,
		"Family Organizer: meals",
		"What is planned to eat in the coming days."
	],
	[
		"family-organizer-chores",
		ai,
		"Family Organizer: chores",
		"Today’s chores to check off, for everyone or one child."
	]
];
function ci() {
	customElements.get("family-organizer-card-editor") || customElements.define("family-organizer-card-editor", oi);
	let e = window.customCards ??= [];
	for (let [t, n, r, i] of si) customElements.get(t) || customElements.define(t, n), e.some((e) => e.type === t) || e.push({
		type: t,
		name: r,
		description: i,
		preview: !0
	});
}
//#endregion
//#region src/sweet-home.ts
var li = "family-organizer", ui = "custom:sweet-home-card", di = "custom:sweet-home", fi = "family-organizer-sweet-home", pi = (e, t) => ({
	path: e,
	theme: typeof t.theme == "string" ? t.theme : "classic"
});
function mi(e) {
	if (Array.isArray(e)) {
		for (let t of e) {
			let e = mi(t);
			if (e) return e;
		}
		return;
	}
	if (!e || typeof e != "object") return;
	let t = e;
	return t.type === ui ? t : mi(t.cards) || mi(t.sections) || mi(t.card);
}
function hi(e, t) {
	if (!t) return;
	if (t.strategy?.type === di) return pi(`/${e}`, t.strategy);
	let n = Array.isArray(t.views) ? t.views : [];
	for (let t = 0; t < n.length; t++) {
		let r = mi(n[t]);
		if (r) return pi(`/${e}/${n[t].path || t}`, r);
	}
}
async function gi(e) {
	let t = Object.entries(e.panels || {}).filter(([, e]) => e?.component_name === "lovelace").map(([e, t]) => t?.url_path || e);
	return (await Promise.all(t.map(async (t) => {
		try {
			return hi(t, await e.callWS({
				type: "lovelace/config",
				url_path: t === "lovelace" ? null : t,
				force: !1
			}));
		} catch {
			return;
		}
	}))).find(Boolean);
}
function _i() {
	try {
		let e = JSON.parse(localStorage.getItem(fi) || "null");
		return e && typeof e.path == "string" ? pi(e.path, e) : void 0;
	} catch {
		return;
	}
}
function vi(e) {
	e ? localStorage.setItem(fi, JSON.stringify(e)) : localStorage.removeItem(fi);
}
function yi(e) {
	history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: !1 } }));
}
function bi(e) {
	let t = document.createElement("button"), n = document.createElement("span"), r = document.createElement("ha-icon"), i = document.createElement("span");
	return t.type = "button", t.className = "tb", t.dataset.gezin = "", t.title = e, t.setAttribute("aria-label", e), n.className = "ti", r.setAttribute("icon", "mdi:account-group"), n.append(r), i.className = "tl", i.textContent = e, t.append(n, i), t.addEventListener("click", (e) => {
		e.stopPropagation(), yi(`/${li}`);
	}), t;
}
function xi(e) {
	let t = e.shadowRoot?.getElementById("tabs");
	if (!t) return;
	let n = t.querySelector("[data-gezin]");
	if (!e.hass?.panels?.[li]) {
		n?.remove();
		return;
	}
	let r = t.querySelector("[data-tab=\"calendar\"]");
	if (r && r.style.display !== "none" && (r.style.display = "none"), n) return;
	let i = bi((e.hass.locale?.language || e.hass.language || "").startsWith("nl") ? "Gezin" : "Family"), a = t.querySelector("[data-tab=\"home\"]");
	a ? a.after(i) : t.prepend(i);
}
function Si() {
	let e = /* @__PURE__ */ new WeakMap(), t = (t) => {
		try {
			let n = t.shadowRoot?.getElementById("tabs");
			n && e.get(t) !== n && (e.set(t, n), new MutationObserver(() => xi(t)).observe(n, { childList: !0 })), xi(t);
		} catch (e) {
			console.warn("Family Organizer could not add its button to Sweet Home", e);
		}
	};
	customElements.whenDefined("sweet-home-card").then(() => {
		let e = customElements.get("sweet-home-card").prototype, n = Object.getOwnPropertyDescriptor(e, "hass");
		if (!n?.set) return;
		let r = n.set;
		Object.defineProperty(e, "hass", {
			...n,
			set(e) {
				r.call(this, e), requestAnimationFrame(() => t(this));
			}
		});
	});
}
//#endregion
//#region src/look.ts
var Ci = [
	{
		id: "standard",
		skin: "",
		en: "Standard",
		nl: "Standaard",
		colors: [
			"#f4ede1",
			"#fffaf2",
			"#c45013"
		]
	},
	{
		id: "aurora",
		skin: "classic",
		en: "Northern lights",
		nl: "Noorderlicht",
		colors: [
			"#17305e",
			"#0f172a",
			"#2dd4bf"
		]
	},
	{
		id: "terracotta",
		skin: "terracotta",
		en: "Terracotta",
		nl: "Terracotta",
		colors: [
			"#efe4d3",
			"#c9573e",
			"#93c19d"
		]
	},
	{
		id: "winter",
		skin: "winter",
		en: "Winter",
		nl: "Winter",
		colors: [
			"#08182a",
			"#3d5a73",
			"#5fd8ee"
		]
	},
	{
		id: "parchment",
		skin: "frieren",
		en: "Parchment",
		nl: "Perkament",
		colors: [
			"#4a6b7c",
			"#f2e8d3",
			"#b99a63"
		]
	},
	{
		id: "carbon",
		skin: "carbon",
		en: "Carbon",
		nl: "Carbon",
		colors: [
			"#131418",
			"#33353c",
			"#45bf6c"
		]
	},
	{
		id: "homeassistant",
		skin: "ha",
		en: "HA theme",
		nl: "HA-thema",
		colors: [
			"var(--primary-background-color,#fafafa)",
			"var(--card-background-color,#fff)",
			"var(--primary-color,#03a9f4)"
		]
	}
], wi = [
	{
		id: "auto",
		icon: "◐",
		en: "System",
		nl: "Systeem"
	},
	{
		id: "light",
		icon: "☼",
		en: "Light",
		nl: "Licht"
	},
	{
		id: "dark",
		icon: "☾",
		en: "Dark",
		nl: "Donker"
	}
], Ti = [
	{
		id: "left",
		icon: "◧",
		en: "Left",
		nl: "Links"
	},
	{
		id: "right",
		icon: "◨",
		en: "Right",
		nl: "Rechts"
	},
	{
		id: "top",
		icon: "⬒",
		en: "Top",
		nl: "Boven"
	},
	{
		id: "bottom",
		icon: "⬓",
		en: "Bottom",
		nl: "Onder"
	}
], Q = {
	theme: "family-organizer-theme",
	palette: "family-organizer-palette",
	menu: "family-organizer-layout"
}, Ei = "family-organizer-sweet-home", Di = "family-look-changed", Oi = (e) => e === "light" || e === "dark" ? e : "auto", ki = (e) => Ci.some((t) => t.id === e) ? String(e) : "standard";
function Ai(e, t) {
	return Ti.some((t) => t.id === e) ? e : e === "sweethome" ? "top" : t === "bottom" ? "bottom" : "left";
}
function ji(e, t, n) {
	let r = Ci.find((t) => t.id === e)?.skin || "", i = t === "dark" || t === "auto" && !!n;
	return r === "ha" ? {
		skin: r,
		look: n ? "dark" : "light"
	} : r ? r === "winter" && !i ? {
		skin: "winter-light",
		look: "dark"
	} : {
		skin: r,
		look: i ? "dark" : "light"
	} : {
		skin: r,
		look: i ? "dark" : t === "light" ? "light" : "auto"
	};
}
function Mi(e, t) {
	return e === "sweethome" ? Ci.find((e) => e.skin && e.skin === t)?.id || "standard" : "";
}
function Ni() {
	try {
		return JSON.parse(localStorage.getItem(Ei) || "null")?.theme;
	} catch {
		return;
	}
}
function Pi(e = {}) {
	let t = localStorage.getItem(Q.theme), n = localStorage.getItem(Q.palette), r = localStorage.getItem(Q.menu);
	return {
		theme: Oi(t || e.theme),
		palette: ki(n || Mi(t, Ni()) || e.palette),
		menu: Ai(r || e.layout, e.overview_position)
	};
}
function Fi(e) {
	let t = Mi(localStorage.getItem(Q.theme), Ni());
	t && !localStorage.getItem(Q.palette) && localStorage.setItem(Q.palette, t);
	for (let [t, n] of Object.entries(e)) localStorage.setItem(Q[t], n);
	window.dispatchEvent(new CustomEvent(Di));
}
function Ii(e) {
	let t = (t) => {
		(!t.key || Object.values(Q).includes(t.key)) && e();
	};
	return window.addEventListener(Di, e), window.addEventListener("storage", t), () => {
		window.removeEventListener(Di, e), window.removeEventListener("storage", t);
	};
}
//#endregion
//#region src/palette-styles.ts
var Li = o`
  .app { --pink:#be185d; --amber:#a16207; --violet:#6d28d9; --blue:#1d4ed8; }
  .app[data-theme=dark] { --pink:#f472b6; --amber:#fbbf24; --violet:#a78bfa; --blue:#60a5fa; }
  .app[data-skin=classic][data-theme=dark] { --bg:#060a14; --surface:#0f172a; --panel:rgba(17,24,43,.62); --row:rgba(255,255,255,.04); --text:#e7ecf6; --muted:#a0abc2; --line:rgba(255,255,255,.1); --soft:#18213a; --orange:#2dd4bf; --orange-soft:#123640; --green:#34d399; --pink:#f472b6; --amber:#fbbf24; --violet:#a78bfa; --blue:#60a5fa; --button-bg:color-mix(in srgb,#2dd4bf 18%,transparent); --button-text:#2dd4bf; --button-line:color-mix(in srgb,#2dd4bf 45%,transparent); --today:#0f766e; --sky:radial-gradient(1200px 700px at 15% -10%,#17305e 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#3b1b52 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#0d3b44 0%,transparent 60%); --clock:linear-gradient(120deg,#fff 30%,#a5b4fc 70%,#5eead4); --radius:24px; --shadow:0 20px 50px -20px rgba(0,0,0,.6); }
  .app[data-skin=classic][data-theme=light] { --bg:#eef2f7; --surface:#fff; --panel:rgba(255,255,255,.82); --row:rgba(15,23,42,.035); --text:#0f172a; --muted:#566074; --line:rgba(15,23,42,.12); --soft:#e6ebf2; --orange:#0f766e; --orange-soft:#d5f0ec; --green:#047857; --pink:#be185d; --amber:#a16207; --violet:#6d28d9; --blue:#1d4ed8; --button-bg:#0f766e; --button-text:#fff; --button-line:#0f766e; --today:#0f766e; --sky:radial-gradient(1200px 700px at 15% -10%,#dbeafe 0%,transparent 60%),radial-gradient(900px 600px at 100% 10%,#ede9fe 0%,transparent 55%),radial-gradient(900px 700px at 50% 120%,#ccfbf1 0%,transparent 60%); --clock:linear-gradient(120deg,#0f172a 30%,#4f46e5 70%,#0d9488); --radius:24px; --shadow:0 10px 30px -18px rgba(15,23,42,.35); }
  .app[data-skin=terracotta][data-theme=dark] { --bg:#19212d; --surface:#222c3a; --panel:#222c3a; --row:rgba(255,240,222,.045); --text:#f1e7d8; --muted:#b3ab9f; --line:rgba(255,236,214,.12); --soft:#2b3646; --orange:#93c19d; --orange-soft:#2f4440; --green:#93c19d; --pink:#e97a5c; --amber:#e6a94d; --violet:#c99bb9; --blue:#92b2cf; --button-bg:color-mix(in srgb,#93c19d 18%,transparent); --button-text:#93c19d; --button-line:color-mix(in srgb,#93c19d 45%,transparent); --today:#4c7657; --sky:radial-gradient(900px 600px at 0% -10%,rgba(201,87,62,.14),transparent 60%),radial-gradient(800px 600px at 100% 100%,rgba(95,138,105,.12),transparent 60%); --clock:linear-gradient(#fbf3e7,#fbf3e7); --radius:22px; --shadow:0 14px 30px -18px rgba(0,0,0,.75); }
  .app[data-skin=terracotta][data-theme=light] { --bg:#efe4d3; --surface:#f8f0e4; --panel:#f8f0e4; --row:rgba(92,62,40,.05); --text:#3a2d25; --muted:#6a5c51; --line:rgba(92,62,40,.16); --soft:#eee1cf; --orange:#33633f; --orange-soft:#d5e5d2; --green:#33633f; --pink:#b04330; --amber:#8f5714; --violet:#7d4d6e; --blue:#3b648a; --button-bg:#33633f; --button-text:#fff; --button-line:#33633f; --today:#33633f; --sky:radial-gradient(900px 600px at 0% -10%,rgba(201,87,62,.12),transparent 60%),radial-gradient(800px 600px at 100% 100%,rgba(95,138,105,.12),transparent 60%); --clock:linear-gradient(#2e231c,#2e231c); --radius:22px; --shadow:0 12px 26px -18px rgba(92,62,40,.45); }
  .app[data-skin=carbon][data-theme=dark] { --bg:#131418; --surface:#1c1d22; --panel:#1c1d22; --row:#232429; --text:#f4f5f7; --muted:#a0a4ad; --line:rgba(255,255,255,.075); --soft:#26282d; --orange:#45bf6c; --orange-soft:#1f3a2a; --green:#45bf6c; --pink:#f0776a; --amber:#f7a43b; --violet:#8c95f5; --blue:#4fa3d9; --button-bg:color-mix(in srgb,#45bf6c 18%,transparent); --button-text:#45bf6c; --button-line:color-mix(in srgb,#45bf6c 45%,transparent); --today:#1f7f42; --sky:linear-gradient(transparent,transparent); --clock:linear-gradient(#fff,#fff); --radius:20px; --shadow:inset 0 1px 0 rgba(255,255,255,.07),0 12px 24px -12px rgba(0,0,0,.85); }
  .app[data-skin=carbon][data-theme=light] { --bg:#e9eaed; --surface:#f6f7f9; --panel:#f6f7f9; --row:#eeeff2; --text:#1b1d22; --muted:#5f636d; --line:rgba(20,22,28,.1); --soft:#e6e8ec; --orange:#126a31; --orange-soft:#d3eadb; --green:#126a31; --pink:#b93526; --amber:#935a0b; --violet:#4f55db; --blue:#1f6296; --button-bg:#126a31; --button-text:#fff; --button-line:#126a31; --today:#126a31; --sky:linear-gradient(transparent,transparent); --clock:linear-gradient(#0e0f12,#0e0f12); --radius:20px; --shadow:inset 0 1px 0 rgba(255,255,255,.9),0 10px 22px -14px rgba(20,22,28,.4); }
  .app[data-skin=winter][data-theme=dark] { --bg:#08182a; --surface:#0f2639; --panel:rgba(22,46,70,.6); --row:rgba(190,225,255,.05); --text:#e8f2fb; --muted:#a3b9ce; --line:rgba(190,225,255,.16); --soft:#16324a; --orange:#5fd8ee; --orange-soft:#133f54; --green:#5eead4; --pink:#fb7185; --amber:#fbbf24; --violet:#b4b4fb; --blue:#7cc4fa; --button-bg:color-mix(in srgb,#5fd8ee 18%,transparent); --button-text:#5fd8ee; --button-line:color-mix(in srgb,#5fd8ee 45%,transparent); --today:#0e7490; --sky:radial-gradient(900px 520px at 50% -12%,rgba(56,189,248,.2),transparent 62%),radial-gradient(700px 520px at 100% 35%,rgba(45,212,191,.1),transparent 60%),radial-gradient(800px 620px at 0% 100%,rgba(37,78,140,.34),transparent 62%); --clock:linear-gradient(#fff,#fff); --radius:22px; --shadow:0 20px 50px -20px rgba(0,0,0,.6); }
  .app[data-skin=winter-light][data-theme=dark] { --bg:#3d5a73; --surface:#3e5b74; --panel:rgba(28,52,74,.42); --row:rgba(255,255,255,.07); --text:#fff; --muted:#dbe7f1; --line:rgba(255,255,255,.24); --soft:#486882; --orange:#a4f5f8; --orange-soft:#2f566c; --green:#7ef0b0; --pink:#ffb3be; --amber:#fde047; --violet:#dcd2ff; --blue:#cfe3ff; --button-bg:rgba(16,42,62,.42); --button-text:#a4f5f8; --button-line:color-mix(in srgb,#a4f5f8 45%,transparent); --today:#155e75; --sky:radial-gradient(520px 360px at 100% 0%,rgba(190,222,242,.2),transparent 70%),radial-gradient(700px 520px at 0% 40%,rgba(18,40,62,.35),transparent 65%),linear-gradient(180deg,#44627c 0%,#3b5870 45%,#4a6983 100%); --clock:linear-gradient(#fff,#fff); --radius:22px; --shadow:0 14px 30px -18px rgba(10,25,40,.6); }
  .app[data-skin=frieren][data-theme=dark] { --bg:#0b1429; --surface:#151e37; --panel:#151e37; --row:#1b2543; --text:#efe6d2; --muted:#b3ac9a; --line:rgba(201,170,110,.32); --soft:#1f2947; --orange:#4fd1b5; --orange-soft:#18403f; --green:#45c486; --pink:#ec8494; --amber:#e3b443; --violet:#aba4f2; --blue:#86a9e0; --button-bg:color-mix(in srgb,#4fd1b5 18%,transparent); --button-text:#4fd1b5; --button-line:color-mix(in srgb,#4fd1b5 45%,transparent); --today:#1f7a6a; --sky:radial-gradient(900px 520px at 70% -10%,rgba(74,98,160,.35),transparent 65%),radial-gradient(800px 600px at 0% 100%,rgba(30,60,90,.4),transparent 62%); --clock:linear-gradient(#f6ecd6,#f6ecd6); --radius:12px; --shadow:0 14px 24px -12px rgba(3,8,20,.75); }
  .app[data-skin=frieren][data-theme=light] { --bg:#4a6b7c; --surface:#f4ecda; --panel:#f2e8d3; --row:#f8f2e3; --text:#3a2e22; --muted:#6b5c48; --line:rgba(150,118,70,.38); --soft:#e9dcc0; --orange:#20695e; --orange-soft:#d3e2d3; --green:#2c6f49; --pink:#943343; --amber:#7f590f; --violet:#564cab; --blue:#3b5f97; --button-bg:#20695e; --button-text:#fff; --button-line:#20695e; --today:#20695e; --sky:radial-gradient(700px 420px at 95% 80%,rgba(220,235,225,.12),transparent 65%),linear-gradient(180deg,#4d7079 0,#486b77 45%,#3f6171 75%,#395b6b 100%); --clock:linear-gradient(#fffaf0,#fffaf0); --radius:12px; --shadow:0 14px 24px -12px rgba(10,22,35,.7); }
  /* The theme of Home Assistant, as it sets its colors on the page. What a theme leaves out falls back to the colors of Home Assistant itself. */
  .app[data-skin=ha] { --bg:var(--primary-background-color,#fafafa); --surface:var(--card-background-color,var(--ha-card-background,#fff)); --panel:var(--ha-card-background,var(--card-background-color,#fff)); --row:color-mix(in srgb,var(--primary-text-color,#212121) 5%,transparent); --text:var(--primary-text-color,#212121); --muted:var(--secondary-text-color,#727272); --line:var(--divider-color,rgba(0,0,0,.12)); --soft:var(--secondary-background-color,#e5e5e5); --orange:var(--primary-color,#03a9f4); --orange-soft:color-mix(in srgb,var(--primary-color,#03a9f4) 18%,var(--card-background-color,#fff)); --green:var(--success-color,#43a047); --pink:var(--error-color,#db4437); --amber:var(--warning-color,#ffa600); --violet:var(--purple-color,#926bc7); --blue:var(--info-color,#039be5); --button-bg:var(--primary-color,#03a9f4); --button-text:var(--text-primary-color,#fff); --button-line:var(--primary-color,#03a9f4); --today:var(--primary-color,#03a9f4); --sky:linear-gradient(transparent,transparent); --clock:linear-gradient(var(--primary-text-color,#212121),var(--primary-text-color,#212121)); --radius:var(--ha-card-border-radius,12px); --shadow:var(--ha-card-box-shadow,none); }
  .app[data-skin=ha][data-theme=dark] { --bg:var(--primary-background-color,#111); --surface:var(--card-background-color,var(--ha-card-background,#1c1c1c)); --panel:var(--ha-card-background,var(--card-background-color,#1c1c1c)); --row:color-mix(in srgb,var(--primary-text-color,#e1e1e1) 6%,transparent); --text:var(--primary-text-color,#e1e1e1); --muted:var(--secondary-text-color,#9b9b9b); --line:var(--divider-color,rgba(225,225,225,.12)); --soft:var(--secondary-background-color,#282828); --orange-soft:color-mix(in srgb,var(--primary-color,#03a9f4) 22%,var(--card-background-color,#1c1c1c)); --button-bg:color-mix(in srgb,var(--primary-color,#03a9f4) 22%,transparent); --button-text:var(--primary-color,#03a9f4); --button-line:color-mix(in srgb,var(--primary-color,#03a9f4) 50%,transparent); --clock:linear-gradient(var(--primary-text-color,#e1e1e1),var(--primary-text-color,#e1e1e1)); }
`, Ri = o`
  .app main a:not([class]) { color:var(--orange); }
  .house-button ha-icon { --mdc-icon-size:20px; }
  .layout-title { margin:4px 0 0; font-size:13px; }
  .layout-options { margin-top:10px; }
  .palette-options { display:grid; grid-template-columns:repeat(auto-fit,minmax(104px,1fr)); }
  .theme-options>button>.palette-colors { display:flex; padding:3px; border:1px solid var(--line); border-radius:999px; background:var(--surface); font-size:0; }
  .palette-colors i { width:16px; height:16px; border-radius:50%; } .palette-colors i+i { margin-left:-4px; }

  /* Color themes: palette-styles.ts has the colors, this is where they go */
  .app[data-skin] { background:var(--bg); }
  .app[data-skin]::before { z-index:0; background:var(--sky); }
  .app[data-skin] :is(input,select,textarea) { box-shadow:none; }
  .app[data-skin] .workspace,.app[data-skin] .sweet-header { z-index:1; }
  .app[data-skin] :is(.surface,.calendar-surface,.agenda,.section-toolbar,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip) { background:var(--panel); }
  .app[data-skin] button:not(.primary):not(.quick-add):not(.sweet-add):not(.danger-primary) { box-shadow:none; }
  .app[data-skin] :is(.primary,.quick-add,.sweet-add) { background:var(--button-bg); color:var(--button-text); border-color:var(--button-line); box-shadow:none; }
  .app[data-skin] :is(.primary,.quick-add,.sweet-add):hover:not(:disabled) { background:color-mix(in srgb,var(--today) 88%,#000); color:#fff; border-color:var(--button-line); }
  .app[data-skin] .brand-symbol { background:var(--today); box-shadow:none; }
  .app[data-skin] :is(.day-number.today,.time-header .today) { background:var(--today); color:#fff; }
  .app[data-skin] .now-line { border-color:var(--pink); }
  .app[data-skin] .book-page.book-cover { background:linear-gradient(150deg,color-mix(in srgb,var(--today) 80%,#1e3a8a),var(--today)); border-color:var(--today); }
  .app[data-skin] :is(.agenda-event,.quick-menu button) { border-radius:14px; background:var(--row); }
  .app[data-skin] :is(.calendar-header,.list-hero) { background:color-mix(in srgb,var(--today) 88%,#1e3a8a); }
  .app[data-skin] .reward-image { background:var(--row); }
  .app[data-skin=classic] .calendar-header,.app[data-skin=classic] .list-hero { background:linear-gradient(135deg,#3b4fa8,#0f766e); }
  .app[data-skin=frieren] :is(h1,h2,h3,.sweet-clock time) { font-family:'Palatino Linotype','Book Antiqua',Palatino,Georgia,serif; font-weight:600; letter-spacing:0; }
  /* Frieren, light: cream words on the painted sky, brown ones on the parchment cards */
  .app[data-skin=frieren][data-theme=light] :is(.sweet-top,.topbar,main) { --text:#fffaf0; --muted:#e6ebe6; --green:#a5ebbf; --blue:#cfe0fa; --amber:#ffe08a; --pink:#ffc2ca; --violet:#dcd7ff; color:var(--text); }
  .app[data-skin=frieren][data-theme=light] main :is(.surface,.calendar-surface,.calendar-header,.agenda,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip,.book-page,.calendar-popup,.banner,button,input,select,textarea) { --text:#3a2e22; --muted:#6b5c48; --green:#2c6f49; --blue:#3b5f97; --amber:#7f590f; --pink:#943343; --violet:#564cab; }
  .app[data-skin=frieren][data-theme=light] main :is(.surface,.calendar-surface,.calendar-header,.agenda,.list-view,.meal-day,.recipe-card,.reward-tile,.today-member-strip,.book-page:not(.book-cover),.calendar-popup,.banner) { color:var(--text); }
  .app[data-skin=frieren][data-theme=light][data-layout=classic] main .section-toolbar { --text:#3a2e22; --muted:#6b5c48; color:var(--text); }
  .app[data-skin] .person-task-header :is(.points-badge,.coin-badge) { color:var(--amber); }
  .app[data-skin][data-layout=classic] .recipe-placeholder span { color:var(--text); }
  .app[data-skin][data-layout=classic] main .calendar-header { --text:#fff; --muted:#fff; color:#fff; }
  .app[data-skin][data-layout=classic] :is(.calendar-header-filter,.calendar-header-add,.calendar-header-nav button,.calendar-header-nav button.icon-button,.list-hero-filter,.list-hero-add) { background:rgba(0,0,0,.16); color:#fff; }
  .app[data-skin=frieren][data-theme=light] main :is(input,select,textarea) { color:var(--text); }
  .app[data-skin=frieren][data-theme=light] main .list-type-chips .chip { color:#fffaf0; background:rgba(20,35,55,.45); }
  .app[data-skin=frieren][data-theme=light] .sweet-top :is(.sweet-chip:not(.sweet-add),.ha-shell-menu) { background:rgba(20,35,55,.45); color:var(--text); }

  /* Fixed light colors of the chores and prizes that were hard to read on a dark background */
  .app[data-theme=dark] .group-title { color:var(--text); }
  .app[data-theme=dark] .person-task-card { border-color:var(--line); }
  .app[data-theme=dark] .manage-toggle,.app[data-theme=dark] .pause-toggle { background:var(--soft); border-color:var(--line); color:var(--text); }
  .app[data-theme=dark] .chores-manage-panel,.app[data-theme=dark] .manage-existing,.app[data-theme=dark] .manage-item,.app[data-theme=dark] .manage-item.routine { background:var(--soft); border-color:var(--line); }

  /* Layout: the clock and the tabs at the top instead of a menu at the side */
  .app[data-layout=sweethome] { display:block; }
  .app[data-layout=sweethome][data-theme=dark]:not([data-skin]) { background:var(--bg); }
  .app[data-layout=sweethome][data-theme=dark]:not([data-skin])::before { background:none; }
  .app[data-layout=sweethome] .workspace { width:100%; }
  .app[data-layout=sweethome] main { padding:0 26px 40px; max-width:1600px; }
  .sweet-header { position:relative; max-width:1600px; margin:0 auto; padding:22px 26px 18px; }
  .sweet-top { display:flex; align-items:flex-end; justify-content:space-between; flex-wrap:wrap; gap:14px 20px; margin-bottom:18px; }
  .sweet-greeting { font-size:15px; font-weight:500; color:var(--muted); }
  .sweet-clock { display:flex; align-items:baseline; flex-wrap:wrap; gap:0 14px; }
  .sweet-clock time { font-size:52px; line-height:1.1; font-weight:700; letter-spacing:-2px; font-variant-numeric:tabular-nums; }
  .sweet-clock span { font-size:16px; font-weight:500; color:var(--muted); }
  .app[data-skin] .sweet-clock time { color:transparent; background:var(--clock); -webkit-background-clip:text; background-clip:text; }
  .sweet-chips { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .sweet-chip { min-height:44px; max-width:280px; padding:0 15px 0 8px; gap:8px; font-size:14px; font-weight:500; background:var(--panel,var(--surface)); }
  .sweet-chip span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .sweet-chip ha-icon { --mdc-icon-size:17px; display:grid; place-items:center; flex:none; width:28px; height:28px; border-radius:50%; color:var(--c,currentColor); background:color-mix(in srgb,var(--c,currentColor) 18%,transparent); }
  .sweet-add { background:var(--orange-soft); color:var(--orange); border-color:color-mix(in srgb,var(--orange) 45%,transparent); font-weight:600; }
  .sweet-chips .ha-shell-menu { width:44px; min-height:44px; margin:0; padding:0; justify-content:center; border-radius:50%; background:var(--panel,var(--surface)); }
  .sweet-chips .ha-shell-menu>span:last-child { display:none; }
  .sweet-tabs { display:flex; gap:4px; padding:6px; overflow-x:auto; scrollbar-width:none; border:1px solid var(--line); border-radius:20px; background:var(--panel,var(--surface)); box-shadow:0 12px 30px -16px rgba(0,0,0,.35); }
  .sweet-tabs::-webkit-scrollbar { display:none; }
  .sweet-tabs button { flex:none; min-height:44px; gap:8px; padding:0 15px; border:0; border-radius:14px; background:transparent; color:var(--muted); font-size:14px; font-weight:600; white-space:nowrap; box-shadow:none; }
  .sweet-tabs button:hover:not(:disabled) { transform:none; background:var(--row,var(--soft)); }
  .sweet-tabs button.active { color:var(--orange); background:var(--orange-soft); }
  .app[data-skin=classic] .sweet-tabs button.active { color:var(--text); background:linear-gradient(135deg,rgba(99,102,241,.42),rgba(20,184,166,.3)); box-shadow:inset 0 0 0 1px rgba(255,255,255,.13); }
  .sweet-tabs ha-icon { --mdc-icon-size:20px; }

  /* Layout: lists */
  .app[data-layout=sweethome] .lists-toolbar { padding:0; border:0; background:none; box-shadow:none; }
  .app[data-layout=sweethome] .lists-toolbar .eyebrow { display:none; }
  .app[data-layout=sweethome] .lists-toolbar .toolbar-actions { gap:16px; }
  .app[data-layout=sweethome] .lists-toolbar label:not(.check) { flex-direction:row; align-items:center; gap:8px; white-space:nowrap; color:var(--muted); }
  .app[data-layout=sweethome] .lists-toolbar select { min-height:44px; background:var(--panel,var(--surface)); color:var(--text); }
  .app[data-layout=sweethome] .list-type-chips .chip { min-height:44px; font-size:14px; font-weight:600; color:var(--text); background:color-mix(in srgb,var(--list-color) 14%,transparent); border-color:color-mix(in srgb,var(--list-color) 45%,transparent); }
  .app[data-layout=sweethome] .lists-overview { grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr)); }
  .list-card-icon { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:12px; color:var(--list-color); background:color-mix(in srgb,var(--list-color) 16%,transparent); }
  .list-card-icon ha-icon { --mdc-icon-size:20px; }
  .list-card-count { flex:none; padding:3px 10px; border-radius:999px; font-size:13px; font-weight:600; color:var(--list-color); background:color-mix(in srgb,var(--list-color) 16%,transparent); border:1px solid color-mix(in srgb,var(--list-color) 35%,transparent); }
  .app[data-layout=sweethome] .list-card { container-type:inline-size; }
  @container (max-width:370px) { .list-card-count span { display:none; } }
  .app[data-layout=sweethome] .list-card-heading h3 { flex:1; min-width:0; overflow-wrap:anywhere; font-size:17px; font-weight:600; color:var(--text); }
  .app[data-layout=sweethome] .list-card-menu .icon-button { min-width:36px; min-height:36px; color:var(--muted); }
  .app[data-layout=sweethome] .list-card-items { gap:6px; }
  .app[data-layout=sweethome] .list-item-row { flex-wrap:nowrap; gap:6px; min-height:48px; padding:2px 6px 2px 12px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .list-item-row label.check { flex:1 1 auto; min-width:0; min-height:44px; gap:12px; font-size:15px; }
  .app[data-layout=sweethome] .list-item-row.with-offers { flex-wrap:wrap; padding-bottom:8px; }
  .app[data-layout=sweethome] .list-item-row.with-offers label.check { flex:1 1 0; }
  .app[data-layout=sweethome] .item-offers { font-size:13px; padding:0 6px; }
  .app[data-layout=sweethome] .item-offers summary,.app[data-layout=sweethome] .offer-suggestion button { min-height:44px; font-size:13px; }
  .app[data-layout=sweethome] .list-item-row label.check span { min-width:0; overflow-wrap:anywhere; line-height:1.25; }
  .app[data-layout=sweethome] .list-item-row input[type=checkbox] { appearance:none; width:22px; height:22px; min-height:22px; margin:0; border:2px solid var(--list-color); border-radius:50%; background:none; box-shadow:none; cursor:pointer; }
  .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked { border-color:var(--green); background:var(--green) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath fill='none' stroke='%23fff' stroke-width='4' stroke-linecap='round' stroke-linejoin='round' d='M6 12.5l4 4 8-9'/%3E%3C/svg%3E") center/16px no-repeat; }
  .list-item-person { display:block; font-size:12px; font-weight:400; color:var(--muted); }
  .app[data-layout=sweethome] .qty-stepper { gap:0; padding:0; border:0; background:none; }
  .app[data-layout=sweethome] .qty-stepper span { font-size:15px; }
  .app[data-layout=sweethome] .qty-stepper .icon-button { min-width:34px; min-height:44px; font-size:19px; color:var(--muted); }
  .app[data-layout=sweethome] .qty-stepper .icon-button:last-child { color:var(--orange); }
  .app[data-layout=sweethome] .list-item-row>.icon-button { min-height:44px; color:var(--muted); }
  .app[data-layout=sweethome] .list-card>.text-button { min-height:44px; margin-top:6px; padding:0 14px; justify-content:center; font-size:14px; font-weight:600; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .list-card-items+.text-button { color:var(--orange); background:color-mix(in srgb,var(--orange) 16%,transparent); border-color:color-mix(in srgb,var(--orange) 45%,transparent); }

  /* Layout: every page. Titles stand on the page with an icon, cards hold the content */
  .app[data-layout=sweethome] main { font-size:14px; }
  .app[data-layout=sweethome] :is(.surface,.calendar-surface,.agenda,.list-view,.today-member-strip.person-day-strip) { border-radius:var(--radius,24px); }
  .app[data-layout=sweethome] :is(.section-toolbar,.settings-intro) { padding:0; margin:0 0 16px; border:0; border-radius:0; background:none; box-shadow:none; }
  .app[data-layout=sweethome] :is(.section-toolbar,.settings-intro,.surface,.agenda,.recipe-hero) .eyebrow { display:none; }
  .app[data-layout=sweethome] :is(.section-toolbar h2,.settings-intro h2) { display:flex; align-items:center; gap:10px; margin:0; font-size:24px; font-weight:700; letter-spacing:-.3px; }
  .app[data-layout=sweethome] .settings-intro p { margin:8px 0 0; }
  .app[data-layout=sweethome] .section-toolbar button,.app[data-layout=sweethome] .surface-heading>button { min-height:44px; padding:0 15px; border-radius:14px; font-size:14px; font-weight:600; }
  .app[data-layout=sweethome] .section-toolbar .icon-button { min-width:44px; padding:0; }
  .app[data-layout=sweethome] .section-toolbar .manage-toggle { padding:0 16px; background:var(--panel,var(--surface)); border-color:var(--line); color:var(--text); }
  .app[data-layout=sweethome] .section-toolbar .pause-toggle { background:var(--panel,var(--surface)); border-color:var(--line); color:var(--text); }
  .app[data-layout=sweethome] .surface-heading>button { flex:none; white-space:nowrap; padding:0 12px; }
  .app[data-layout=sweethome] .surface-heading { margin-bottom:12px; }
  .app[data-layout=sweethome] .surface-heading>div { display:flex; align-items:center; min-width:0; }
  .app[data-layout=sweethome] :is(.surface-heading h2,.surface-heading h3,.settings-grid h3) { display:flex; align-items:center; gap:10px; margin:0; font-size:17px; font-weight:600; }
  .title-row { gap:10px; }
  .app[data-layout=sweethome] .list-card-count { color:color-mix(in srgb,var(--list-color) 68%,var(--text)); }
  .app[data-layout=sweethome] .list-card>.text-button { color:color-mix(in srgb,var(--list-color,var(--orange)) 72%,var(--text)); }
  .app[data-layout=sweethome] .compact-row { min-height:48px; padding:6px 12px; margin:0 0 6px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:15px; }
  .app[data-layout=sweethome] .compact-row strong { font-size:15px; font-weight:500; }
  .app[data-layout=sweethome] .empty { padding:28px 16px; }
  .app[data-layout=sweethome] hr { border:0; border-top:1px solid var(--line); margin:26px 0; }

  /* Today */
  .app[data-layout=sweethome] .today-member-strip.person-day-strip { flex-direction:row; flex-wrap:wrap; align-items:center; justify-content:space-between; padding:12px 18px; }
  .app[data-layout=sweethome] .person-day-head { display:flex; align-items:baseline; gap:8px; }
  .app[data-layout=sweethome] .person-day-head .eyebrow { margin:0; font-size:14px; font-weight:500; letter-spacing:0; text-transform:none; color:var(--muted); }
  .app[data-layout=sweethome] .person-day-head h3 { margin:0; font-size:17px; }
  .app[data-layout=sweethome] .person-day-grid .agenda-event,.app[data-layout=sweethome] .agenda .agenda-event { gap:3px; margin:0 0 6px; padding:10px 12px; border-radius:12px; font-size:15px; background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .agenda-event strong { font-weight:600; }
  .app[data-layout=sweethome] .agenda-event .event-time { font-size:13px; }
  .app[data-layout=sweethome] .person-day-grid .surface>.primary { align-self:stretch; min-height:44px; border-radius:12px; font-size:14px; }

  /* Calendar */
  .app[data-layout=sweethome] :is(.calendar-header,.list-hero) { border:1px solid var(--line); background:var(--panel,var(--surface)); color:var(--text); }
  .app[data-layout=sweethome] .calendar-header { border-radius:var(--radius,24px); padding:14px 18px; box-shadow:var(--shadow); }
  .app[data-layout=sweethome] :is(.calendar-header-actions,.list-hero-actions) { flex-direction:row; flex-wrap:wrap; justify-content:flex-end; align-items:center; }
  .app[data-layout=sweethome] :is(.calendar-header-filter,.calendar-header-nav button,.calendar-header-nav button.icon-button,.list-hero-filter) { min-height:44px; width:auto; border:1px solid var(--line); border-radius:14px; background:var(--row,var(--soft)); color:var(--text); font-size:14px; }
  .app[data-layout=sweethome] :is(.calendar-header-add,.list-hero-add) { min-height:44px; width:auto; border:1px solid var(--button-line,var(--orange)); border-radius:14px; background:var(--button-bg,var(--orange-soft)); color:var(--button-text,var(--orange)); font-size:14px; }
  .app[data-layout=sweethome] .calendar-header-people { flex-wrap:nowrap; }
  .app[data-layout=sweethome] .list-hero { border-width:0 0 1px; border-radius:0; padding:18px 20px; }
  .app[data-layout=sweethome] .list-hero-date p { font-size:15px; } .app[data-layout=sweethome] .list-hero-date strong { font-size:40px; } .app[data-layout=sweethome] .list-hero-date span { font-size:20px; }
  .app[data-layout=sweethome] .list-hero-weather strong { font-size:32px; } .app[data-layout=sweethome] .list-hero-weather span { font-size:17px; } .app[data-layout=sweethome] .list-hero-weather small { font-size:14px; }
  .app[data-layout=sweethome] .list-day { padding:0 14px 8px; background:none; }
  .app[data-layout=sweethome] .list-day h3 { padding:14px 4px 8px; border:0; background:none; font-size:18px; font-weight:600; text-transform:none; }
  .app[data-layout=sweethome] .list-day h3 span:first-child::first-letter { text-transform:uppercase; }
  .app[data-layout=sweethome] .list-day.is-today h3 span:first-child { color:var(--orange); }
  .app[data-layout=sweethome] .list-day h3 small { font-size:14px; font-weight:500; color:var(--muted); }
  .app[data-layout=sweethome] .list-day-icon { display:none; }
  .app[data-layout=sweethome] .list-day .muted.empty-day { margin:0; padding:4px; font-size:14px; }
  .app[data-layout=sweethome] .list-event { grid-template-columns:128px 36px minmax(0,1fr) auto; gap:12px; min-height:52px; margin:0 0 6px; padding:8px 14px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:17px; }
  .app[data-layout=sweethome] .list-event .event-time { font-size:15px; color:var(--muted); font-variant-numeric:tabular-nums; }
  .app[data-layout=sweethome] .list-event .event-type { color:#fff; width:32px; height:32px; font-size:17px; }
  .app[data-layout=sweethome] .list-event .event-copy .muted { font-size:13px; }
  .app[data-layout=sweethome] .list-event .event-people .avatar { box-shadow:none; }
  .app[data-layout=sweethome] :is(.month-cell,.weekday-row,.time-labels) { background:transparent; }
  .app[data-layout=sweethome] .weekday-row { border-bottom:1px solid var(--line); }
  .app[data-layout=sweethome] .month-cell.outside { background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .month-cell .event-chip { border-radius:7px; font-size:12px; }
  .app[data-layout=sweethome] .time-labels { background:var(--surface); }
  .app[data-layout=sweethome] .agenda h2 { margin-top:0; }
  .app[data-layout=sweethome] .agenda .muted,.app[data-layout=sweethome] .agenda-toggle { font-size:13px; }
  .app[data-layout=sweethome] .agenda>.primary { min-height:44px; border-radius:12px; font-size:14px; }

  /* Meals and recipes */
  .app[data-layout=sweethome] .meal-day { border-radius:18px; background:var(--panel,var(--surface)); }
  .app[data-layout=sweethome] .meal-day>header { background:none; } .app[data-layout=sweethome] .meal-today>header { background:var(--orange-soft); }
  .app[data-layout=sweethome] .meal-day>header>span { font-size:12px; }
  .app[data-layout=sweethome] .meal-slot { min-height:112px; }
  .app[data-layout=sweethome] .meal-slot>.eyebrow { font-size:11px; letter-spacing:.06em; }
  .app[data-layout=sweethome] .meal-title { font-size:14px; } .app[data-layout=sweethome] .meal-title small { font-size:12px; }
  .app[data-layout=sweethome] .meal-slot .text-button { font-size:12px; }
  .app[data-layout=sweethome] .meal-empty { margin-top:0; width:100%; min-height:40px; border-radius:10px; font-size:12px; }
  .app[data-layout=sweethome] :is(.recipe-card,.reward-tile) { border-radius:18px; background:var(--panel,var(--surface)); }
  .app[data-layout=sweethome] .recipe-card h3 { font-size:17px; } .app[data-layout=sweethome] .recipe-card .eyebrow { font-size:11px; }
  .app[data-layout=sweethome] .recipe-placeholder,.app[data-layout=sweethome] .recipe-card:nth-child(3n+2) .recipe-placeholder { background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] :is(.recipe-placeholder,.recipe-card>img) { height:140px; }
  .app[data-layout=sweethome] .recipe-placeholder span { display:none; }
  .app[data-layout=sweethome] .recipe-toolbar :is(input,select,button) { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .ingredient-row { font-size:15px; }

  /* Chores and prizes */
  .app[data-layout=sweethome] .person-task-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr)); gap:18px; margin-top:0; }
  .app[data-layout=sweethome] .person-task-card { min-height:0; padding:18px; border-color:var(--line); border-radius:var(--radius,24px); background:var(--panel,var(--surface)); box-shadow:var(--shadow); }
  .app[data-layout=sweethome] .person-task-header .avatar,.app[data-layout=sweethome] .free-icon { width:36px; height:36px; min-width:36px; }
  .app[data-layout=sweethome] .free-icon { border-radius:12px; background:color-mix(in srgb,var(--violet) 16%,transparent); }
  .app[data-layout=sweethome] .person-task-header .row-copy strong { font-size:17px; font-weight:600; }
  .app[data-layout=sweethome] .person-task-header :is(.points-badge,.coin-badge) { padding:3px 10px; border-radius:999px; font-size:13px; font-weight:600; color:color-mix(in srgb,var(--amber) 68%,var(--text)); background:color-mix(in srgb,var(--amber) 14%,transparent); }
  .app[data-layout=sweethome] .person-task-header .points-stack { gap:6px; }
  .app[data-layout=sweethome] .group-title { font-size:12px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); }
  .app[data-layout=sweethome] .task-list { min-height:0; }
  .app[data-layout=sweethome] .task-empty { margin:0; padding:4px 0; font-size:14px; }
  .app[data-layout=sweethome] .task-tile { --tile:var(--amber); align-items:center; min-height:56px; padding:4px 6px; border-radius:12px; border:1px solid var(--line); background:var(--row,var(--soft)); box-shadow:none; color:var(--text); }
  .app[data-layout=sweethome] .task-tile.tile-routine { --tile:var(--blue); }
  .app[data-layout=sweethome] .task-tile.is-available,.app[data-layout=sweethome] .task-tile.is-available.tile-task,.app[data-layout=sweethome] .task-tile.is-available.tile-routine { border-color:color-mix(in srgb,var(--tile) 45%,transparent); background:color-mix(in srgb,var(--tile) 12%,transparent); box-shadow:none; }
  .app[data-layout=sweethome] .task-tile .task-icon { align-self:center; width:42px; min-width:42px; height:42px; border:0; border-radius:12px; color:var(--tile); background:color-mix(in srgb,var(--tile) 16%,transparent); }
  .app[data-layout=sweethome] .task-tile .task-icon ha-icon { --mdc-icon-size:24px; width:24px; height:24px; }
  .app[data-layout=sweethome] .task-tile .task-title { font-size:15px; font-weight:600; color:var(--text); }
  .app[data-layout=sweethome] .task-tile .task-meta { font-size:13px; color:var(--muted); }
  .app[data-layout=sweethome] .task-tile .task-action { min-width:44px; min-height:44px; border:0; background:none; color:var(--tile); font-size:24px; }
  .app[data-layout=sweethome] :is(.chores-manage-panel,.manage-existing,.manage-item,.manage-item.routine) { border-color:var(--line); background:var(--row,var(--soft)); }
  .app[data-layout=sweethome] .manage-item strong { font-size:15px; }
  .app[data-layout=sweethome] .reward-name { font-size:17px; font-weight:600; }
  .app[data-layout=sweethome] .reward-buy { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .treasury-people { margin-bottom:4px; }

  /* Contacts and settings */
  .app[data-layout=sweethome] .birthday-grid { grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr)); }
  .app[data-layout=sweethome] .birthday-card { padding:16px 18px; }
  .app[data-layout=sweethome] .birthday-card .icon-button+.icon-button { margin-left:-6px; }
  .app[data-layout=sweethome] .birthday-card { border-left:1px solid var(--line); }
  .app[data-layout=sweethome] .birthday-card :is(h3,.countdown) { font-size:16px; } .app[data-layout=sweethome] .birthday-card p { font-size:14px; margin:3px 0 0; }
  .app[data-layout=sweethome] .person-card :is(p,small) { font-size:13px; }
  .app[data-layout=sweethome] .person-card button { min-height:40px; border-radius:12px; font-size:13px; }
  .app[data-layout=sweethome] .settings-grid { margin-top:18px; gap:18px; }
  @media(min-width:951px) { .app[data-layout=sweethome] .settings-grid { grid-template-rows:auto 1fr; } .app[data-layout=sweethome] .settings-grid>article:nth-child(3) { grid-column:2; grid-row:1 / span 2; } }
  .app[data-layout=sweethome] .settings-grid button { border-radius:12px; min-height:44px; }
  .app[data-layout=sweethome] .settings-grid .toolbar-actions { margin-top:12px; }
  .app[data-layout=sweethome] .settings-grid dl>div { align-items:center; min-height:44px; margin:0 0 6px; padding:8px 12px; border:1px solid var(--line); border-radius:12px; background:var(--row,var(--soft)); font-size:14px; }
  .app[data-layout=sweethome] .settings-grid :is(dt,dd,p,label) { font-size:14px; }
  .app[data-layout=sweethome] .settings-grid .primary { min-height:44px; border-radius:12px; font-size:14px; }
  .app[data-layout=sweethome] .theme-options button { border-radius:16px; }

  /* Fingers: the touch area of 44 px stays, with the same round check mark in it */
  @media(max-width:700px),(pointer:coarse) {
    .app[data-skin] input[type=checkbox]:checked:before { background:var(--today); border-color:var(--today); }
    .app[data-layout=sweethome] .list-item-row { padding-left:2px; }
    .app[data-layout=sweethome] .list-item-row label.check { gap:2px; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox],.app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked { width:44px; height:44px; min-height:44px; border:0; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:before { box-sizing:border-box; width:22px; height:22px; border:2px solid var(--list-color); border-radius:50%; background:none; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:before { border-color:#047857; background:#047857; }
    .app[data-layout=sweethome] .list-item-row input[type=checkbox]:checked:after { font-size:13px; }
    .app[data-layout=sweethome] .sweet-tabs button { min-width:0; }
  }
  @media(max-width:1000px) and (min-width:701px) { .app[data-layout=sweethome] .calendar-header { grid-template-columns:minmax(0,1fr) auto; } .app[data-layout=sweethome] .calendar-header-actions { grid-column:1 / -1; justify-content:flex-start; justify-self:start; } }
  @media(max-width:1000px) { .sweet-tabs { justify-content:space-between; } .sweet-tabs button { padding:0 12px; } .sweet-tabs button>span { display:none; } }
  @media(max-width:700px) {
    .sweet-header { padding:20px 14px 14px; }
    .sweet-top { margin-bottom:14px; }
    .sweet-greeting,.sweet-clock span { font-size:14px; }
    .sweet-clock time { font-size:40px; letter-spacing:-1.5px; }
    .sweet-chips { flex-wrap:nowrap; width:calc(100% + 28px); margin:0 -14px; padding:0 14px; overflow-x:auto; scrollbar-width:none; }
    .sweet-chips::-webkit-scrollbar { display:none; }
    .sweet-chips>* { flex:none; }
    .sweet-chips .ha-shell-menu { order:-2; } .sweet-chips .sweet-add { order:-1; }
    .sweet-tabs button { padding:0; flex:1 1 0; }
    .app[data-layout=sweethome] .list-card { padding:14px; }
    .app[data-layout=sweethome] .list-card-menu { gap:0; }
    .app[data-layout=sweethome] .list-card-menu .icon-button { min-width:38px; }
    .app[data-layout=sweethome] .list-item-row>.icon-button { min-width:32px; }
      .app[data-layout=sweethome] main { padding:0 14px 32px; }
    .app[data-layout=sweethome] .calendar-header { grid-template-columns:minmax(0,1fr); }
    .app[data-layout=sweethome] .list-event { grid-template-columns:auto 32px minmax(0,1fr); font-size:16px; }
    .app[data-layout=sweethome] .list-event .event-people { grid-column:3; justify-content:flex-start; }
    .app[data-layout=sweethome] .list-event .event-time { font-size:13px; }
    .app[data-layout=sweethome] .list-hero { grid-template-areas:"date people" "actions actions" "weather weather"; padding:16px; }
    .app[data-layout=sweethome] .list-hero-people { justify-content:flex-end; }
    .app[data-layout=sweethome] .list-hero-actions { justify-self:start; justify-content:flex-start; }
    .app[data-layout=sweethome] .treasury-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; }
    .app[data-layout=sweethome] .reward-tile { padding:12px; }
    .app[data-layout=sweethome] .meal-heading .date-navigation { flex-wrap:wrap; }
    .app[data-layout=sweethome] .person-day-nav { width:100%; gap:6px; }
    .app[data-layout=sweethome] .person-day-strip-avatars { flex:1; min-width:0; }
    .app[data-layout=sweethome] .recipe-grid { grid-template-columns:minmax(0,1fr); }
    .app[data-layout=sweethome] .calendar-header-people { justify-content:flex-start; }
    .app[data-layout=sweethome] .calendar-header-actions { flex-direction:row; flex-wrap:wrap; justify-self:start; justify-content:flex-start; }
  }
  .sweet-tab-end { display:flex; align-items:center; gap:8px; margin-left:auto; padding-left:8px; flex:none; } .sweet-tab-end .sweet-chip { min-height:40px; } .sweet-tab-end .ha-shell-menu>span:not(.ha-menu-icon) { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); }
`, zi = [
	[
		"produce",
		"Fruit & vegetables",
		"Groente & fruit",
		"aardappel appel banaan peer sinaasappel mandarijn citroen limoen druif druiven aardbei aardbeien framboos frambozen bes bessen kiwi mango ananas meloen avocado tomaat tomaten komkommer paprika sla ijsbergsla spinazie andijvie boerenkool broccoli bloemkool kool wortel wortels wortelen peen ui uien knoflook prei courgette aubergine champignon champignons paddenstoel paddenstoelen boon bonen sperziebonen snijbonen radijs biet bieten pompoen venkel asperge asperges gember basilicum peterselie koriander munt bieslook tijm rozemarijn taugé fruit groente potato potatoes apple apples banana bananas pear pears orange oranges lemon lemons lime limes grape grapes strawberry strawberries raspberry blueberries tomato tomatoes cucumber pepper lettuce spinach kale cabbage carrot carrots onion onions garlic leek zucchini eggplant mushroom mushrooms beans beet pumpkin ginger basil parsley cilantro mint"
	],
	[
		"bakery",
		"Bread & bakery",
		"Brood & bakkerij",
		"brood broodjes bolletjes stokbrood croissant croissants krentenbol krentenbollen wrap wraps tortilla tortillas pita naan beschuit cracker crackers knäckebröd ontbijtkoek cake taart bread buns baguette rolls bagel bagels"
	],
	[
		"meat",
		"Meat & fish",
		"Vlees & vis",
		"vlees gehakt kip kipfilet kippendij kipdijfilet biefstuk rundvlees rundergehakt varkensvlees speklap spek spekjes worst rookworst braadworst hamburger hamburgers shoarma ham salami rosbief filet vis zalm tonijnsteak kabeljauw garnaal garnalen haring makreel mosselen vega vegaburger tofu tempeh meat beef pork chicken bacon sausage sausages mince fish salmon cod shrimp turkey"
	],
	[
		"dairy",
		"Dairy & eggs",
		"Zuivel & eieren",
		"melk karnemelk havermelk amandelmelk sojamelk yoghurt kwark vla skyr boter roomboter margarine kaas mozzarella feta parmezaan brie geitenkaas roomkaas zuivelspread room slagroom kookroom creme crème ei eieren milk yogurt butter cheese cream egg eggs"
	],
	[
		"pantry",
		"Pantry",
		"Houdbaar",
		"pasta spaghetti penne macaroni lasagne lasagnebladen rijst couscous quinoa bulgur mie noedels noodles bloem meel suiker basterdsuiker zout peper olie olijfolie zonnebloemolie azijn ketjap sojasaus mayonaise ketchup mosterd saus pastasaus passata tomatenpuree tomatenblokjes bouillon bouillonblokje bouillonblokjes kruiden komijn kaneel kerrie paprikapoeder kokosmelk linzen kikkererwten mais tonijn soep pindakaas hagelslag jam honing stroop muesli cruesli havermout cornflakes ontbijtgranen noten walnoten amandelen rozijnen bakpoeder gist vanillesuiker maizena rice flour sugar salt oil vinegar sauce mustard stock broth spices cumin cinnamon curry lentils chickpeas corn tuna soup peanut honey oats cereal nuts almonds raisins yeast"
	],
	[
		"frozen",
		"Frozen",
		"Diepvries",
		"diepvries diepvriespizza ijs ijsjes ijsblokjes friet frites patat pizza vissticks kroket kroketten frikandel frikandellen frozen fries icecream"
	],
	[
		"drinks",
		"Drinks",
		"Dranken",
		"water spa cola frisdrank limonade sap sinaasappelsap appelsap siroop bier wijn koffie koffiebonen koffiepads koffiecups thee chocomel ice-tea juice soda beer wine coffee tea lemonade"
	],
	[
		"snacks",
		"Snacks & sweets",
		"Snacks & snoep",
		"chips koek koekjes koekje stroopwafel stroopwafels chocolade snoep drop popcorn borrelnootjes toastjes reep repen cookies cookie chocolate candy crisps"
	],
	[
		"household",
		"Household",
		"Huishouden",
		"wc-papier toiletpapier keukenpapier keukenrol vaatwastabletten vaatwasblokjes afwasmiddel wasmiddel wasverzachter allesreiniger schoonmaakmiddel bleek vuilniszakken vuilniszak aluminiumfolie bakpapier vershoudfolie spons sponzen batterijen kaarsen lamp servetten kattenvoer hondenvoer kattenbak kattenbakvulling toilet detergent foil sponge batteries candles napkins"
	],
	[
		"care",
		"Care & health",
		"Verzorging",
		"shampoo conditioner douchegel zeep handzeep tandpasta tandenborstel tandenborstels deodorant scheermesjes luiers billendoekjes maandverband tampons pleisters paracetamol zonnebrand wattenschijfjes zakdoekjes soap toothpaste toothbrush diapers wipes razors sunscreen tissues"
	]
], Bi = "other", Vi = [...zi.map(([e]) => e), Bi], Hi = new Map(zi.flatMap(([e, , , t]) => t.split(" ").map((t) => [t, e]))), Ui = [...Hi].filter(([e]) => e.length >= 4).sort((e, t) => t[0].length - e[0].length);
function Wi(e, t) {
	let n = zi.find((t) => t[0] === e);
	return n ? n[t ? 2 : 1] : t ? "Overig" : "Other";
}
function Gi(e, t = {}) {
	let n = String(e.name || "").trim().toLowerCase(), r = e.aisle || t[n];
	if (r && Vi.includes(r)) return r;
	let i = n.split(/[\s,()/+&]+/).filter(Boolean);
	for (let e of [n.replaceAll(" ", "-"), ...[...i].reverse()]) if (Hi.has(e)) return Hi.get(e);
	for (let e of [...i].reverse()) {
		let t = Ui.find(([t]) => e.endsWith(t));
		if (t) return t[1];
	}
	return Bi;
}
function Ki(e, t = {}) {
	return Vi.map((n) => ({
		id: n,
		items: e.filter((e) => Gi(e, t) === n)
	})).filter((e) => e.items.length);
}
//#endregion
//#region src/styles.ts
var qi = o`
  :host { display:block; min-height:var(--full,100vh); font:14px/1.5 Inter, "Segoe UI", system-ui, -apple-system, sans-serif; color:var(--primary-text-color,#2f2a24); }
  * { box-sizing:border-box; }
  .app { --bg:var(--primary-background-color,#f6f0e8); --surface:var(--card-background-color,#fffaf4); --text:var(--primary-text-color,#2f2a24); --muted:var(--secondary-text-color,#71665d); --line:var(--divider-color,#e8ddd1); --soft:var(--secondary-background-color,#f4e9dd); --orange:#c85a23; --orange-soft:color-mix(in srgb,var(--orange) 12%,var(--surface)); --green:#3f7654; --shadow:0 16px 48px rgba(45, 28, 12, .08); display:flex; position:relative; min-height:var(--full,100vh); background:radial-gradient(circle at top left, rgba(255,255,255,.72), transparent 34%), radial-gradient(circle at top right, rgba(232, 187, 146, .2), transparent 28%), var(--bg); color:var(--text); }
  /* Kinds of spending, in an order that stays apart for colour blind people too. */
  .app { --cat-1:#257de0; --cat-2:#f47230; --cat-3:#00b894; --cat-4:#f2a600; --cat-5:#ee7fac; --cat-6:#008a17; --cat-7:#6a4ce2; --cat-8:#ec4647; } .app[data-theme=dark] { --cat-1:#338ced; --cat-2:#e76624; --cat-3:#00a888; --cat-4:#d28e05; --cat-5:#e24d8b; --cat-6:#0aac23; --cat-7:#9887ef; --cat-8:#eb6263; }
  .app::before { content:""; position:fixed; inset:0; pointer-events:none; background:linear-gradient(180deg, rgba(255,255,255,.34), transparent 24%); }
  .app[data-theme=light] { --bg:#f6f0e8; --surface:#fffaf4; --text:#2f2a24; --muted:#74695f; --line:#e7dbcf; --soft:#f3e8da; }
  .app[data-theme=dark] { --bg:#161412; --surface:#201c18; --text:#f4eee7; --muted:#c5b8ab; --line:#42372f; --soft:#2c241e; --orange:#f0a15e; --orange-soft:#39271b; --green:#95d0ad; --shadow:0 16px 48px rgba(0, 0, 0, .28); }
  button,input,select,textarea { font:inherit; color:inherit; }
  button,a,input,select,textarea,summary { -webkit-tap-highlight-color:transparent; }
  button,.button-link { display:inline-flex; align-items:center; justify-content:center; gap:7px; min-height:40px; padding:9px 14px; border:1px solid var(--line); border-radius:999px; background:var(--surface); color:var(--text); cursor:pointer; font-weight:650; text-decoration:none; transition:background .15s,border-color .15s,transform .15s,box-shadow .15s; box-shadow:0 1px 0 rgba(255,255,255,.45) inset; }
  button:hover:not(:disabled),.button-link:hover { background:var(--soft); border-color:color-mix(in srgb,var(--text) 20%,var(--line)); transform:translateY(-1px); }
  button:disabled { opacity:.5; cursor:not-allowed; }
  button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible { outline:3px solid var(--orange); outline-offset:3px; }
  input,select,textarea { width:100%; min-height:42px; padding:10px 12px; background:var(--surface); border:1px solid var(--line); border-radius:14px; box-shadow:0 1px 0 rgba(255,255,255,.45) inset; }
  input[type=checkbox] { width:19px; height:19px; min-height:19px; padding:0; accent-color:var(--orange); flex-shrink:0; }
  input[type=color] { padding:4px; }
  input[type=date] { min-width:140px; width:auto; color-scheme:light dark; }
  [data-theme=light] input { color-scheme:light; }
  [data-theme=dark] input { color-scheme:dark; }
  textarea { resize:vertical; }
  label { display:flex; flex-direction:column; gap:6px; font-weight:600; font-size:13px; }
  h1,h2,h3,p { margin:0; }
  h1 { font-size:34px; letter-spacing:-1.3px; font-weight:760; line-height:1.15; }
  h2 { font-size:24px; letter-spacing:-.55px; line-height:1.28; }
  h3 { font-size:18px; letter-spacing:-.25px; }
  p { margin:8px 0; }
  small { font-size:12px; }
  hr { border:0; border-top:1px solid var(--line); margin:28px 0; }
  .muted { color:var(--muted); font-weight:400; }
  .eyebrow { font-size:10px; letter-spacing:2.1px; color:var(--muted); font-weight:760; text-transform:uppercase; }
  .primary,.quick-add { background:linear-gradient(135deg,#c85a23,#a33b18); color:#fff; border-color:#a33b18; box-shadow:0 10px 24px rgba(200,90,35,.18); }
  .primary:hover:not(:disabled),.quick-add:hover:not(:disabled) { background:linear-gradient(135deg,#b84d1d,#922f11); border-color:#922f11; }
  .danger { color:var(--error-color,#bb342f); }
  [data-theme=dark] .danger { color:#ffb4ab; }
  .danger-primary { color:#fff; background:#af302c; border-color:#af302c; }
  .icon-button { min-width:40px; padding:5px 10px; font-size:21px; line-height:1; }
  .text-button { padding:0; min-height:28px; background:none; border:0; font-size:12px; justify-content:flex-start; box-shadow:none; }
  .subtle { border:0; background:none; color:var(--muted); box-shadow:none; }
  .wide { width:100%; }
  .sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
  .skip-link { position:fixed; top:-80px; left:16px; background:var(--surface); color:var(--text); padding:12px 14px; z-index:100; border-radius:999px; border:1px solid var(--line); box-shadow:var(--shadow); }
  .skip-link:focus { top:12px; }
  .sidebar { width:280px; min-width:280px; padding:24px 18px 18px; background:color-mix(in srgb,var(--surface) 90%,transparent); border-right:1px solid var(--line); position:sticky; height:var(--full,100vh); top:0; display:flex; flex-direction:column; overflow-y:auto; backdrop-filter:blur(18px); box-shadow:12px 0 40px rgba(33, 23, 13, .05); }
  .sidebar nav button .nav-icon { font-size:20px; width:25px; text-align:center; }
  .brand { display:flex; align-items:center; gap:11px; text-decoration:none; color:var(--text); font-size:18px; line-height:1.15; letter-spacing:-.4px; padding:10px 12px; border-radius:22px; background:var(--surface); border:1px solid var(--line); box-shadow:var(--shadow); }
  .brand-symbol { width:46px; height:46px; border-radius:16px; background:linear-gradient(135deg,#d96f2d,#aa4217); color:#fff; display:grid; place-items:center; font-size:30px; box-shadow:0 8px 18px rgba(170,66,23,.22); }
  .sidebar>.eyebrow { margin:10px 12px 4px; font-size:9px; }
  .sidebar nav { display:flex; flex-direction:column; gap:8px; margin-top:8px; flex:0 0 auto; }
  .sidebar nav button { display:flex; width:100%; justify-content:flex-start; gap:11px; padding:13px 14px; border:1px solid transparent; background:transparent; border-radius:18px; font-size:13px; color:var(--muted); text-align:left; }
  .sidebar nav button.active { color:var(--orange); background:var(--orange-soft); border-color:color-mix(in srgb,var(--orange) 18%,var(--line)); box-shadow:0 10px 20px rgba(200,90,35,.08); }
  .sidebar nav button:hover:not(.active) { background:color-mix(in srgb,var(--surface) 80%,var(--soft)); color:var(--text); }
  .nav-icon { font-size:22px; width:25px; text-align:center; }
  .sidebar-family { margin-top:10px; padding:18px 14px; border:1px solid var(--line); border-radius:20px; background:var(--surface); box-shadow:var(--shadow); }
  .avatar-stack { display:flex; margin-top:15px; padding-left:3px; flex-wrap:wrap; }
  .avatar-stack .avatar { border:2px solid var(--surface); margin-left:-3px; width:33px; height:33px; }
  .sidebar-family p { font-size:11px; color:var(--muted); margin-top:10px; }
  .sidebar-feature-links { display:flex; flex-direction:column; gap:10px; margin-top:14px; }
  .sidebar-feature-links strong { display:block; }
  .sidebar-feature-links small { display:block; margin-top:4px; }
  .sidebar-note { color:var(--muted); padding:16px 12px 0; font-size:10px; }
  .sidebar-ha-menu { margin:12px 0 0; min-height:44px; justify-content:flex-start; font-size:12px; color:var(--muted); border:1px solid var(--line); background:var(--surface); border-radius:16px; box-shadow:var(--shadow); }
  .ha-menu-icon { display:inline-block; position:relative; width:20px; height:16px; border-top:2px solid currentColor; border-bottom:2px solid currentColor; }
  .ha-menu-icon:after { content:""; position:absolute; left:0; right:0; top:5px; height:2px; background:currentColor; }
  :host([babycam]) .workspace { padding-top:16px; }
  .workspace { width:calc(100% - 280px); min-width:0; overflow-x:hidden; position:relative; }
  .app[data-bottom-nav=true] .sidebar { display:none; }
  .app[data-bottom-nav=true] .workspace { width:100%; }
  .app[data-menu=right] .sidebar { order:2; border-right:0; border-left:1px solid var(--line); box-shadow:-12px 0 40px rgba(33, 23, 13, .05); }
  .topbar { padding:28px 32px 18px; display:flex; align-items:center; justify-content:space-between; gap:20px; max-width:1400px; margin:0 auto; }
  .topbar h1 { margin-top:4px; }
  .topbar p { color:var(--muted); margin-bottom:0; font-size:13px; }
  .quick-add { position:sticky; top:10px; left:auto; width:100%; z-index:3; flex-shrink:0; border-radius:999px; padding:10px 17px; margin:10px 8px 14px; }
  .quick-add>span { font-size:24px; font-weight:400; line-height:1; }
  main { padding:0 32px 40px; outline:none; max-width:1400px; margin:auto; }
  .app[data-bottom-nav=true] main { padding-bottom:132px; }
  .floating-nav { position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:50; display:flex; align-items:center; justify-content:center; gap:8px; padding:10px 14px; width:fit-content; max-width:min(calc(100vw - 32px), 920px); overflow-x:auto; scrollbar-width:none; border:1px solid color-mix(in srgb,var(--line) 75%,transparent); border-radius:999px; background:color-mix(in srgb,var(--surface) 92%,transparent); box-shadow:0 18px 42px rgba(33,23,13,.18); backdrop-filter:blur(18px); -webkit-overflow-scrolling:touch; }
  .floating-nav::-webkit-scrollbar { display:none; }
  .floating-nav button { border-radius:999px; min-height:54px; padding:10px 14px; gap:4px; flex-direction:column; font-size:11px; line-height:1.05; white-space:nowrap; background:transparent; border-color:transparent; box-shadow:none; }
  .floating-nav button>span:first-child { font-size:24px; line-height:1; }
  .app .floating-nav { justify-content:safe center; gap:4px; max-width:min(calc(100vw - 24px),1200px); }
  .app .floating-nav button { flex:none; padding:8px 11px; margin:0; }
  .floating-nav .floating-add { color:var(--orange); }
  .floating-nav button.active { color:var(--orange); background:var(--orange-soft); border-color:color-mix(in srgb,var(--orange) 18%,var(--line)); box-shadow:0 10px 20px rgba(200,90,35,.12); }
  .floating-nav .ha-shell-menu { gap:5px; }
  .floating-nav .ha-shell-menu>span:last-child { font-size:11px; line-height:1.05; }
  .mobile-nav { display:none; }
  .banner { display:flex; justify-content:space-between; align-items:center; gap:14px; padding:14px 18px; border-radius:18px; margin-bottom:18px; background:var(--surface); border:1px solid var(--line); box-shadow:var(--shadow); }
  .banner.error { color:var(--error-color,#bc302b); background:color-mix(in srgb,var(--error-color,#bc302b) 10%,var(--surface)); overflow-wrap:anywhere; }
  [data-theme=dark] .banner.error { color:#ffb4ab; }
  .banner.success { color:var(--green); }
  .saving { color:var(--muted); }
  .surface,.calendar-surface,.agenda { background:var(--surface); border:1px solid var(--line); border-radius:24px; box-shadow:var(--shadow); }
  .surface { padding:26px; }
  .surface-heading { display:flex; align-items:center; justify-content:space-between; gap:15px; margin-bottom:20px; }
  .surface-heading h2 { margin-top:5px; }
  .section-toolbar { display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:16px; margin:0 0 20px; padding:18px 20px; border:1px solid var(--line); border-radius:24px; background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--soft) 52%,var(--surface))); box-shadow:var(--shadow); }
  .date-navigation,.toolbar-actions { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
  .date-navigation h2 { margin-left:9px; font-size:21px; }
  .segmented { display:inline-flex; background:var(--soft); border:1px solid var(--line); border-radius:999px; padding:4px; }
  .segmented button { min-height:32px; border:0; background:transparent; color:var(--muted); padding:5px 13px; font-size:12px; box-shadow:none; }
  .segmented button.active { background:var(--surface); color:var(--text); box-shadow:0 4px 12px rgba(0,0,0,.05); }
  .family-filters { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin-bottom:18px; }
  .chip { border-radius:999px; font-size:12px; min-height:36px; padding:4px 12px 4px 5px; font-weight:550; }
  .chip:first-child { padding-left:13px; }
  .chip.active { color:var(--orange); border-color:var(--orange); background:var(--orange-soft); }
  .avatar { display:inline-grid; place-items:center; width:29px; height:29px; min-width:29px; border-radius:50%; object-fit:cover; vertical-align:middle; box-shadow:0 0 0 2px var(--surface), 0 0 0 4px var(--person-color,#64748b); }
  .avatar-stack .avatar,.agenda-event .avatar,.chip .avatar { box-shadow:0 0 0 1.5px var(--surface), 0 0 0 3px var(--person-color,#64748b); }
  .calendar-header { display:grid; grid-template-columns:minmax(160px,1.2fr) minmax(0,1fr) auto; gap:12px; align-items:center; margin:0 0 16px; padding:16px 18px; border:0; border-radius:24px; color:#fff; background:linear-gradient(135deg,#5e7fc6 0%,#8ca5d6 100%); box-shadow:var(--shadow); }
  .calendar-header-day { display:flex; flex-direction:column; align-items:flex-start; gap:2px; border:0; background:none; padding:0; color:inherit; text-align:left; box-shadow:none; }
  .calendar-header-day strong { font-size:19px; line-height:1.2; }
  .calendar-header-day small { color:inherit; opacity:.85; font-size:12px; font-weight:500; }
  .calendar-header-kicker { font-size:10px; text-transform:uppercase; letter-spacing:1.9px; color:inherit; opacity:.75; font-weight:760; }
  .calendar-header-people { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
  .calendar-person { width:38px; height:38px; min-width:38px; padding:0; border-radius:50%; border:2px solid transparent; box-shadow:none; background:none; }
  .calendar-person.active { border-color:#fff; }
  .calendar-header-actions { display:flex; flex-direction:column; align-items:flex-end; gap:8px; justify-self:end; }
  .calendar-header-filter { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; }
  .calendar-header-add { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; }
  .calendar-header-add:disabled { opacity:.5; cursor:not-allowed; }
  .calendar-header-nav { display:flex; align-items:center; gap:8px; justify-self:end; }
  .calendar-header-nav button { background:rgba(255,255,255,.18); color:#fff; border:1px solid rgba(255,255,255,.4); }
  .calendar-header-nav button.icon-button { background:rgba(255,255,255,.18); }
  .calendar-popup-backdrop { position:fixed; inset:0; z-index:120; display:grid; place-items:center; padding:18px; background:rgba(23,18,14,.32); backdrop-filter:blur(5px); }
  .calendar-popup { width:min(920px,100%); max-height:min(88vh,920px); overflow:auto; background:var(--surface); border:1px solid var(--line); border-radius:28px; box-shadow:var(--shadow); padding:18px; }
  .calendar-popup-header { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px; }
  .calendar-popup-header p { margin-top:4px; color:var(--muted); }
  .popup-tabs { width:100%; margin-bottom:14px; }
  .popup-section { display:flex; flex-direction:column; gap:16px; }
  .popup-section .full-search input { margin-top:6px; }
  .popup-columns { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
  .popup-columns section { display:flex; flex-direction:column; gap:10px; }
  .popup-columns h4 { margin:0 0 2px; font-size:13px; }
  .toggle-row { width:100%; justify-content:space-between; gap:10px; border-radius:18px; padding:10px 12px; text-align:left; box-shadow:none; }
  .toggle-row.hidden { opacity:.55; }
  .toggle-row span:first-child { display:flex; flex-direction:column; gap:2px; min-width:0; text-align:left; }
  .toggle-row strong { display:flex; align-items:center; gap:8px; }
  .toggle-row small { color:var(--muted); font-size:11px; }
  .calendar-search { display:flex; align-items:center; gap:8px; }
  .calendar-search input { min-width:180px; border-radius:999px; padding:8px 14px; }
  .list-view { display:flex; flex-direction:column; gap:0; padding:0; border:1px solid var(--line); border-radius:24px; overflow:hidden; background:var(--surface); }
  .list-hero { display:grid; grid-template-columns:auto 1fr auto; grid-template-areas:"date people actions" "weather weather weather"; gap:12px 20px; align-items:center; padding:22px 22px 18px; color:#fff; background:linear-gradient(135deg,#5e7fc6 0%,#8ca5d6 100%); }
  .list-hero-date { grid-area:date; display:flex; flex-direction:column; align-items:flex-start; gap:2px; border:0; background:none; padding:0; color:inherit; text-align:left; cursor:pointer; box-shadow:none; }
  .list-hero-date.compact { flex-direction:row; align-items:center; gap:8px; padding:9px 16px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); font-size:18px; font-weight:700; }
  .top-bar { display:block; max-width:1400px; margin:18px auto 0; padding:0 32px; } .sweet-header>.top-bar { max-width:none; margin:0 0 14px; padding:0; }
  .list-hero-date p { margin:0; font-size:18px; opacity:.95; text-transform:capitalize; }
  .list-hero-date strong { display:block; font-size:48px; line-height:1; font-weight:700; margin-top:2px; }
  .list-hero-date span { font-size:28px; text-transform:capitalize; }
  .list-hero-date:hover strong { text-decoration:underline; }
  .list-hero-people { grid-area:people; display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
  .list-hero-person { display:inline-flex; padding:0; border:2px solid transparent; border-radius:50%; background:none; cursor:pointer; box-shadow:none; }
  .list-hero-person .avatar { width:44px; height:44px; min-width:44px; font-size:15px; }
  .list-hero-person.active { border-color:#fff; }
  .list-hero-actions { grid-area:actions; justify-self:end; display:flex; flex-direction:column; align-items:flex-end; gap:8px; }
  .list-hero-filter,.list-hero-add { display:inline-flex; align-items:center; gap:6px; padding:9px 14px; border:1px solid rgba(255,255,255,.55); border-radius:999px; background:rgba(255,255,255,.18); color:#fff; font-weight:600; cursor:pointer; box-shadow:none; width:100%; justify-content:center; }
  .list-hero-add:disabled { opacity:.5; cursor:not-allowed; }
  .list-hero-weather { grid-area:weather; display:flex; align-items:baseline; flex-wrap:wrap; gap:4px 12px; margin-top:4px; }
  .list-hero-weather strong { font-size:44px; line-height:1; margin:0; }
  .list-hero-weather span { font-size:22px; }
  .list-hero-weather small { font-size:16px; opacity:.9; }
  .list-day { background:var(--surface); }
  .list-day h3 { display:grid; grid-template-columns:1fr auto auto; align-items:center; gap:12px; margin:0; padding:12px 16px; background:color-mix(in srgb,var(--soft) 70%,var(--surface)); border-top:1px solid var(--line); font-size:28px; font-weight:650; text-transform:lowercase; }
  .list-day h3 small { font-size:22px; font-weight:550; color:var(--text); }
  .list-day-icon { color:#88a1cf; font-size:20px; }
  .list-day .muted.empty-day { font-size:16px; padding:10px 14px; }
  .list-event { display:grid; grid-template-columns:190px 48px minmax(0,1fr) auto; gap:14px; align-items:center; width:100%; text-align:left; border:0; border-top:1px solid var(--line); border-radius:0; padding:14px 14px; margin:0; background:var(--surface); font-size:34px; color:var(--text); }
  .list-event:hover:not(:disabled) { background:var(--soft); }
  .list-event .event-time { font-size:34px; color:var(--text); letter-spacing:.1px; }
  .list-event .event-type { display:inline-grid; place-items:center; width:38px; height:38px; border-radius:10px; background:var(--event-color); font-size:22px; }
  .list-event .event-category-icon,.event-chip-icon { display:inline-grid; place-items:center; }
  .event-chip-icon { font-size:11px; width:16px; height:16px; border-radius:50%; background:rgba(255,255,255,.34); }
  .list-event .event-copy strong { display:block; font-weight:650; line-height:1.15; }
  .list-event .event-copy .muted { display:block; font-size:24px; margin-top:2px; color:var(--muted); }
  .list-event .event-people { display:flex; justify-content:flex-end; gap:6px; }
  .list-event .event-people .avatar { width:34px; height:34px; min-width:34px; box-shadow:0 0 0 2px #fff, 0 0 0 4px var(--person-color,#64748b); }
  .fallback { background:var(--person-color,#64748b); color:#fff; font-size:10px; font-weight:750; text-shadow:0 1px 2px #0007; box-shadow:inset 0 0 0 1px #0001; }
  .calendar-shell { display:grid; grid-template-columns:minmax(0,1fr) 250px; gap:20px; align-items:start; }
  .calendar-shell.overview-left { grid-template-columns:250px minmax(0,1fr); }
  .calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); }
  .overview-left .agenda { order:-1; }
  .overview-bottom .agenda { order:2; }
  .calendar-shell.overview-closed,.calendar-shell.overview-left.overview-closed,.calendar-shell.overview-bottom.overview-closed { grid-template-columns:minmax(0,1fr); }
  .overview-closed .agenda { order:2; padding:5px 14px; }
  .calendar-surface { overflow:hidden; }
  .weekday-row { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); background:var(--soft); border-bottom:1px solid var(--line); }  .weekday-row span { padding:13px 7px; text-align:center; font-size:11px; color:var(--muted); text-transform:uppercase; letter-spacing:.7px; font-weight:700; }
  .month-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); }
  .month-cell { position:relative; min-height:120px; padding:6px 6px 8px; border-right:1px solid var(--line); border-bottom:1px solid var(--line); background:var(--surface); }
  .month-cell:nth-child(7n) { border-right:0; }
  .month-cell:nth-last-child(-n+7) { border-bottom:0; }
  .month-cell.outside { background:color-mix(in srgb,var(--soft) 70%,var(--surface)); }
  .outside .day-number { color:var(--muted); }
  .month-cell.selected { box-shadow:inset 0 0 0 2px var(--orange); background:color-mix(in srgb,var(--orange) 3%,var(--surface)); }
  .cell-heading { display:flex; justify-content:space-between; align-items:center; position:relative; z-index:2; pointer-events:none; margin-bottom:6px; }
  .cell-heading button { pointer-events:auto; }
  .day-number { border:0; background:none; border-radius:50%; width:27px; min-height:27px; padding:0; font-size:11px; }
  .day-number.today,.time-header .today { background:#c45013; color:#fff; border-radius:50%; }
  .date-add { padding:0 5px; min-height:27px; font-size:16px; border:0; background:transparent; color:var(--muted); opacity:0; }
  .month-cell:hover .date-add,.date-add:focus-visible { opacity:1; }
  .cell-create { position:absolute; inset:0; border:0; border-radius:0; background:none; width:100%; opacity:1!important; }
  .cell-create:hover:not(:disabled) { background:color-mix(in srgb,var(--orange) 3%,transparent); }
  .cell-events { position:relative; z-index:2; pointer-events:none; }
  .cell-events>* { pointer-events:auto; }
  .event-chip { display:flex; justify-content:flex-start; align-items:flex-start; gap:4px; width:100%; min-height:22px; padding:3px 5px; margin:2px 0; font-size:10px; line-height:1.35; border:0; border-left:3px solid var(--event-color); border-radius:4px; background:color-mix(in srgb,var(--event-color) 12%,var(--surface)); overflow:hidden; text-align:left; font-weight:400; }
  .event-chip>span:nth-child(2) { overflow:hidden; text-overflow:ellipsis; }
  .event-chip strong { font-weight:600; }
  .event-chip:hover:not(:disabled) { background:color-mix(in srgb,var(--event-color) 22%,var(--surface)); }
  .event-dot { display:inline-block; background:var(--event-color,var(--orange)); height:6px; width:6px; min-width:6px; border-radius:50%; margin-top:4px; }
  .event-chip .event-dot { display:none; }
  .all-day-event { border-left:0; background:color-mix(in srgb,var(--event-color) 20%,var(--surface)); }
  .more-events { min-height:22px; padding:2px 5px; border:0; color:var(--muted); background:none; font-size:10px; }
  .agenda { padding:17px; }
  .agenda-toggle { border:0; padding:0 0 13px; margin-bottom:13px; border-bottom:1px solid var(--line); border-radius:0; justify-content:space-between; background:none; width:100%; color:var(--muted); font-size:11px; }
  .overview-closed .agenda-toggle { border:0; padding:5px 0; margin:0; }
  .agenda h2 { font-size:22px; margin-top:7px; }
  .agenda .muted { font-size:11px; }
  .agenda-events { margin:20px 0; }
  .agenda-event { width:100%; padding:10px 11px; margin:10px 0; align-items:flex-start; display:flex; flex-direction:column; gap:5px; border:1px solid var(--line); border-left:3px solid var(--event-color); text-align:left; font-size:12px; }
  .event-time { color:var(--muted); font-size:12px; font-weight:600; }
  .event-start { font-size:11px; font-weight:700; white-space:nowrap; }
  .event-people { display:flex; gap:5px; flex-wrap:wrap; }
  .agenda-event .avatar { width:23px; height:23px; min-width:23px; }
  .agenda>.primary { width:100%; font-size:12px; }
  .calendar-hint { color:var(--muted); font-size:11px; margin-top:16px; }
  .recurrence-warning { display:block; font-size:12px; }
  .recurrence-warning code { overflow-wrap:anywhere; white-space:normal; }
  .recurrence-warning ul { margin:10px 0 0; padding-left:20px; }
  .time-scroll { overflow:auto; max-height:calc(var(--full,100vh) - 190px); min-height:480px; }
  .time-calendar { min-width:calc(56px + var(--days) * 110px); }
  .time-header,.all-day-row { display:grid; grid-template-columns:56px repeat(var(--days),minmax(0,1fr)); }
  .time-header { background:var(--surface); position:sticky; top:0; z-index:30; border-bottom:1px solid var(--line); }
  .time-header button { border:0; border-right:1px solid var(--line); border-radius:0; flex-direction:column; padding:8px; font-weight:400; }
  .time-header button.active { background:var(--orange-soft); }
  .time-header button strong { font-size:18px; min-width:30px; }
  .all-day-row { min-height:45px; border-bottom:1px solid var(--line); background:var(--soft); }
  .all-day-row>span { font-size:9px; color:var(--muted); padding:9px 4px; }
  .all-day-row>div { padding:5px; border-left:1px solid var(--line); }
  .all-day-row .subtle { padding:0 6px; min-height:24px; }
  .time-body { display:grid; grid-template-columns:56px repeat(var(--days),minmax(0,1fr)); }
  .time-labels { position:sticky; left:0; z-index:20; background:var(--surface); }
  .time-labels span { display:block; height:60px; padding:0 8px 0 0; text-align:right; font-size:11px; color:var(--muted); transform:translateY(-7px); }
  .time-labels span:first-child { visibility:hidden; }
  .time-column { position:relative; border-left:1px solid var(--line); }
  .hour-slot { display:block; width:100%; height:60px; min-height:60px; border:0; border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent); border-radius:0; background:none; padding:0; }
  .hour-slot:hover:not(:disabled) { background:color-mix(in srgb,var(--orange) 8%,transparent); }
  .positioned-events { position:absolute; inset:0; pointer-events:none; }
  .positioned-events .event-chip { position:absolute; display:block; box-sizing:border-box; margin:0; padding:2px 6px; pointer-events:auto; font-size:12px; line-height:1.25; border:0; border-radius:5px; box-shadow:0 0 0 1px var(--surface); background:var(--event-color); color:#fff; overflow:hidden; }
  .positioned-events .event-chip:hover:not(:disabled) { filter:brightness(.92); background:var(--event-color); }
  .positioned-events .event-chip>span { display:block; overflow:hidden; text-overflow:ellipsis; }
  .positioned-events .event-chip .event-chip-icon { display:none; }
  .positioned-events .event-chip strong { display:block; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .positioned-events .event-chip .event-start { display:block; font-size:11px; font-weight:400; opacity:.9; }
  .time-header button strong.today { display:inline-grid; place-items:center; width:32px; height:32px; border-radius:50%; background:var(--orange); color:#fff; }
  .now-line { position:absolute; left:0; right:0; height:1px; background:#d64238; z-index:25; pointer-events:none; }
  .now-line:before { content:""; position:absolute; left:-3px; top:-3px; width:7px; height:7px; border-radius:50%; background:#d64238; }
  .empty { padding:35px 20px; text-align:center; color:var(--muted); }
  .empty h3,.empty h2 { color:var(--text); margin:7px 0; }
  .empty p { max-width:420px; margin:8px auto 18px; font-size:13px; }
  .empty-icon { display:inline-grid; place-items:center; width:46px; height:46px; font-size:27px; color:var(--orange); border-radius:50%; background:var(--orange-soft); }
  .agenda .empty { padding:16px 0; }
  .agenda .empty h3 { font-size:14px; }
  .agenda .empty p { font-size:11px; }
  .loading { padding:100px 20px; }
  .spinner { display:inline-block; width:32px; height:32px; border:3px solid var(--line); border-top-color:var(--orange); border-radius:50%; animation:spin 1s linear infinite; }
  @keyframes spin { to { transform:rotate(360deg); } }
  .shopping-layout { display:grid; grid-template-columns:minmax(0,1fr) 260px; gap:22px; }
  .shopping-aside { display:flex; flex-direction:column; align-items:stretch; align-self:start; gap:10px; }
  .shopping-aside h3 { margin-top:6px; }
  .shopping-aside p { font-size:12px; }
  .list-tabs { display:flex; gap:6px; flex-wrap:wrap; border-bottom:1px solid var(--line); padding-bottom:15px; margin-bottom:16px; }
  .list-tabs button { font-size:12px; border:0; background:var(--soft); }
  .list-tabs button.active { color:var(--orange); background:var(--orange-soft); }
  .list-tools { display:flex; flex-wrap:wrap; gap:15px; align-items:center; margin-bottom:15px; }
  .list-tools label:not(.check) { min-width:140px; }
  .list-tools>button { margin-left:auto; font-size:11px; }
  .check { display:flex; flex-direction:row; align-items:center; gap:8px; font-weight:450; }
  .grocery-row { display:flex; gap:13px; align-items:center; padding:15px 0; border-bottom:1px solid var(--line); }
  .grocery-row:last-child { border-bottom:0; }
  .row-copy { min-width:0; flex:1; display:flex; flex-direction:column; gap:4px; overflow-wrap:anywhere; }
  .row-copy>.muted { font-size:12px; }
  .grocery-row.checked .row-copy strong { text-decoration:line-through; color:var(--muted); }
  .grocery-row>.icon-button { border:0; background:transparent; }
  .store-heading { background:var(--soft); padding:9px 12px; margin:12px -7px 0; border-radius:7px; font-size:12px; }
  .meal-heading { margin:32px 0 20px; }
  .meal-heading h2 { margin-top:5px; }
  .meal-heading .date-navigation>span { color:var(--muted); font-size:12px; margin-left:5px; }
  .meal-grid { display:grid; grid-template-columns:repeat(7,minmax(0,1fr)); gap:10px; }
  .lists-toolbar { margin-bottom:14px; }
  .list-type-chips { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:18px; }
  .list-type-chips .chip { font-size:12px; padding:7px 14px; border-radius:999px; background:var(--soft); border:1px solid var(--line); color:var(--orange); }
  .lists-overview { display:grid; grid-template-columns:repeat(auto-fill,minmax(360px,1fr)); gap:18px; align-items:start; }
  .list-card { padding:18px; display:flex; flex-direction:column; gap:4px; }
  .list-card-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:6px; }
  .list-card-heading h3 { color:var(--orange); font-size:16px; }
  .list-card-menu { display:flex; gap:2px; }
  .list-card-menu .icon-button { min-width:30px; min-height:30px; padding:2px; font-size:15px; border:0; background:transparent; }
  .list-card-items { display:flex; flex-direction:column; }
  .list-card-empty { padding:8px 0; font-size:12px; }
  .list-item-row { display:flex; flex-wrap:wrap; align-items:center; gap:6px 10px; padding:9px 0; border-bottom:1px solid var(--line); }
  .list-item-row:last-child { border-bottom:0; }
  .list-item-row label.check { flex:1 1 140px; min-width:140px; font-weight:500; }
  .list-item-row label.check span { display:inline-block; white-space:normal; word-break:normal; overflow-wrap:break-word; }
  .list-item-row.checked label.check span { text-decoration:line-through; color:var(--muted); }
  .list-item-row.with-offers { flex-wrap:wrap; }
  .back-lists { margin-bottom:16px; }
  .restock { margin-bottom:18px; } .restock ul,.restock-never { list-style:none; margin:8px 0 0; padding:0; } .restock li { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 16px; padding:10px 0; border-top:1px solid var(--line); } .restock li:first-child { border-top:0; } .restock li>div:first-child { flex:1 1 240px; min-width:0; } .restock small { display:block; font-size:13px; line-height:1.45; }
  .restock-acts { display:flex; flex-wrap:wrap; gap:6px; } .restock-acts button { min-height:40px; } .restock-never li { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:6px 0; }
  .item-offers { flex:1 0 100%; min-width:0; font-size:12px; }
  .item-offers summary { display:flex; align-items:center; gap:8px; min-height:32px; padding:5px 10px; border-radius:10px; cursor:pointer; list-style:none; color:var(--text); background:color-mix(in srgb,var(--green) 13%,transparent); }
  .item-offers summary::-webkit-details-marker { display:none; }
  .item-offers summary ha-icon { flex:none; color:var(--green); --mdc-icon-size:18px; }
  .offer-best { flex:1; min-width:0; overflow-wrap:anywhere; line-height:1.35; }
  .offer-best small { display:block; font-size:inherit; color:var(--muted); }
  .offer-more { flex:none; font-weight:650; }
  .item-offers ul { list-style:none; margin:4px 0 0; padding:0 10px; }
  .item-offers li { padding:8px 0; border-bottom:1px solid var(--line); line-height:1.4; overflow-wrap:anywhere; }
  .item-offers li:last-child { border-bottom:0; }
  .item-offers li>span:not(.muted),.item-offers li>span.muted:not(strong+.muted) { display:block; }
  .item-offers li a { color:inherit; }
  .offer-suggestion { display:flex; flex-wrap:wrap; align-items:center; gap:6px 8px; margin:0 0 4px; padding:0 10px; }
  .offer-suggestion button { min-height:32px; padding:2px 14px; font-size:12px; }
  .offer-wait { display:flex; gap:8px; margin:0 0 4px; padding:5px 10px; border-radius:10px; line-height:1.35; background:color-mix(in srgb,var(--gold,#d99a2b) 16%,transparent); }
  .offer-wait ha-icon { flex:none; --mdc-icon-size:18px; }
  .offer-wait span { min-width:0; overflow-wrap:anywhere; }
  .offer-wait small { display:block; font-size:inherit; color:var(--muted); }
  .offer-status { margin:0 0 4px; font-size:12px; }
  .list-item-row>.icon-button { flex:0 0 auto; min-width:30px; min-height:30px; padding:2px; font-size:15px; border:0; background:transparent; }
  .qty-stepper { flex:0 0 auto; display:flex; align-items:center; gap:4px; border:1px solid var(--line); border-radius:999px; padding:2px; background:var(--surface); }
  .qty-stepper span { min-width:22px; text-align:center; font-size:12px; font-weight:650; }
  .qty-stepper .icon-button { min-width:26px; min-height:26px; padding:0; font-size:15px; border:0; background:transparent; line-height:1; }
  .list-card-done { margin-top:8px; font-size:12px; color:var(--muted); }
  .list-card-done summary { cursor:pointer; color:var(--orange); }
  .lists-footer { margin-top:22px; }
  .meal-day { background:var(--surface); border:1px solid var(--line); border-radius:12px; overflow:hidden; }
  .meal-day>header { background:var(--soft); padding:13px; display:flex; flex-direction:column; border-bottom:1px solid var(--line); }
  .meal-day>header>span { font-size:11px; text-transform:uppercase; color:var(--muted); }
  .meal-day>header>strong { font-size:21px; }
  .meal-today { border-color:var(--orange); }
  .meal-today>header { background:var(--orange-soft); color:var(--orange); }
  .meal-slot { min-height:128px; padding:12px 9px; border-bottom:1px solid var(--line); display:flex; flex-direction:column; align-items:flex-start; gap:6px; }
  .meal-slot:last-child { border-bottom:0; }
  .meal-slot>.eyebrow { font-size:8px; letter-spacing:1px; }
  .meal-title { display:flex; flex-direction:column; align-items:flex-start; text-align:left; border:0; background:none; padding:0; border-radius:4px; font-size:12px; overflow-wrap:anywhere; }
  .meal-title small { font-size:10px; font-weight:400; color:var(--muted); }
  .meal-empty { margin-top:10px; padding:4px 7px; border:1px dashed var(--line); color:var(--muted); font-size:11px; font-weight:400; }
  .meal-slot .text-button { min-height:20px; font-size:10px; }
  .chore-layout { display:grid; grid-template-columns:minmax(0,1fr) 330px; gap:22px; }
  .chore-card { display:flex; flex-wrap:wrap; gap:12px; align-items:center; padding:17px 0; border-bottom:1px solid var(--line); }
  .chore-card>.row-copy { min-width:150px; }
  .chore-symbol { width:40px; height:40px; border-radius:12px; background:var(--orange-soft); color:var(--orange); display:grid; place-items:center; font-size:22px; }
  .chore-symbol ha-icon { --mdc-icon-size:22px; width:22px; height:22px; }
  .chore-symbol ha-icon:not(:defined) { display:none; }
  .chore-symbol ha-icon:defined+.chore-icon-fallback,.task-icon ha-icon:defined+.chore-icon-fallback { display:none; }
  .chore-card.done .chore-symbol { background:color-mix(in srgb,var(--green) 15%,var(--surface)); color:var(--green); }
  .chore-card.overdue .chore-symbol { color:var(--error-color,#b33930); }
  .assignee { display:flex; align-items:center; gap:7px; color:var(--muted); font-size:11px; margin-top:4px; }
  .assignee .avatar { width:22px; height:22px; min-width:22px; font-size:8px; }
  .points-badge { color:var(--orange); background:var(--orange-soft); padding:4px 8px; border-radius:7px; font-size:11px; font-weight:650; }
  .chore-card button { font-size:11px; }
  .chore-card .icon-button { font-size:19px; padding:4px; min-width:25px; border:0; }
  .leaderboard { align-self:start; }
  .leaderboard h2 { margin:9px 0 20px; }
  .leaderboard>.segmented { display:flex; }
  .leaderboard>.segmented button { flex:1; }
  .leaderboard>.muted { font-size:11px; margin:14px 0; }
  .score-row { display:flex; align-items:center; gap:12px; margin:23px 0; }
  .score-row .avatar { flex:0 0 auto; }
  .rank { width:15px; flex:0 0 auto; color:var(--orange); }
  .score-row .row-copy { font-size:12px; }
  .score-row progress { width:100%; height:6px; accent-color:var(--orange); border:0; overflow:hidden; border-radius:5px; }
  .tasks-toolbar { margin-bottom:12px; }
  .tasks-routines .toolbar-actions { display:flex; gap:10px; align-items:center; }
  .manage-toggle { min-width:88px; font-size:13px; font-weight:700; border-radius:10px; background:#f4efe8; border:1px solid #e4d7c8; color:#5b4a38; }
  .pause-toggle { font-size:16px; width:38px; height:38px; border-radius:10px; background:#fff3e8; border:1px solid #f3d3b8; color:#c26a2e; }
  .paused-banner { background:#fff3e8; color:#c26a2e; border:1px solid #f3d3b8; border-radius:10px; padding:10px 16px; margin:10px 0 18px; font-weight:700; text-align:center; }
  .person-task-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(450px,1fr)); gap:20px; margin:16px 0 24px; }
  .person-task-card { display:flex; flex-direction:column; gap:14px; padding:16px; min-height:520px; background:var(--surface); border:1px solid #f1e7dc; border-radius:14px; box-shadow:0 4px 14px rgba(62, 37, 14, .06); }
  .free-task-card { border:1px solid #d9d0eb; background:var(--surface); }
  .person-task-header { display:flex; align-items:center; gap:10px; padding-bottom:4px; }
  .person-task-header .avatar { width:30px; height:30px; min-width:30px; }
  .person-task-header .row-copy strong { font-size:16px; font-weight:800; letter-spacing:-.2px; }
  .person-task-header .points-badge { background:transparent; border:none; box-shadow:none; padding:0; font-size:14px; color:#b08a4d; }
  .person-task-header .points-stack { margin-left:auto; display:flex; align-items:center; gap:10px; }
  .person-task-header .coin-badge { background:transparent; border:none; box-shadow:none; padding:0; font-size:14px; color:#b08a4d; font-weight:700; }
  .free-icon { width:30px; height:30px; min-width:30px; border-radius:50%; background:#f4eefc; display:grid; place-items:center; font-size:16px; color:#7b5ea8; }
  .task-group { display:flex; flex-direction:column; gap:8px; }
  .group-title { font-size:22px; line-height:1; letter-spacing:-.4px; font-weight:800; color:#1f2a32; }
  .task-list { display:flex; flex-direction:column; gap:6px; min-height:180px; }
  .task-empty { padding:8px 0; font-size:11px; }
  .task-tile { display:flex; align-items:stretch; gap:10px; min-height:56px; padding:0 9px 0 0; border-radius:10px; background:#fff8f1; border:1px solid #f5dfc9; transition:background .2s,border-color .2s,box-shadow .2s; }
  .task-tile.tile-routine { background:#eaf9fc; border-color:#d3edf3; }
  .task-tile.is-available.tile-task { background:#f5b782; border-color:#db8a4d; box-shadow:0 0 0 1px #db8a4d inset; }
  .task-tile.is-available.tile-routine { background:#66bde2; border-color:#2f88b4; box-shadow:0 0 0 1px #2f88b4 inset; }
  .task-tile .task-icon { align-self:stretch; width:56px; min-width:56px; border-radius:9px 0 0 9px; background:color-mix(in srgb,var(--surface) 88%,#fff); color:#ce8447; display:grid; place-items:center; font-size:18px; border-right:1px solid #f0decf; overflow:hidden; }
  .task-tile .task-icon ha-icon { --mdc-icon-size:32px; width:32px; height:32px; }
  .task-tile .task-icon .chore-image { width:100%; height:100%; object-fit:cover; display:block; }
  .task-tile.tile-routine .task-icon { color:#4d8aa0; border-color:#d1e8ee; }
  .chore-image-preview { display:flex; align-items:center; gap:10px; }
  .chore-image-preview img { width:42px; height:42px; border-radius:10px; object-fit:cover; border:1px solid var(--line); background:var(--surface); }
  .chore-image-preview .subtle { padding:4px 0; }
  .recipe-image-preview { flex-wrap:wrap; }
  .recipe-image-preview img { width:84px; height:60px; }
  .recipe-image-preview .muted { font-size:12px; }
  .completion-sound-preview { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
  .completion-sound-preview audio { flex:1; min-width:200px; max-width:100%; }
  .completion-sound-preview .subtle { padding:4px 0; }
  .treasury { display:flex; flex-direction:column; gap:16px; }
  .treasury-people { display:flex; flex-direction:column; gap:6px; }
  .treasury-balance { margin:0; font-size:15px; }
  .treasury-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:16px; }
  .reward-tile { display:flex; flex-direction:column; gap:10px; background:var(--surface); border:1px solid var(--line); border-radius:18px; padding:16px; text-align:center; }
  .reward-tile.affordable { border-color:#d9a43a; box-shadow:0 0 0 2px rgba(217,164,58,.25); }
  .reward-name { margin:0; font-size:18px; font-weight:800; }
  .reward-image { aspect-ratio:1 / 1; border-radius:14px; overflow:hidden; border:1px solid var(--line); display:flex; align-items:center; justify-content:center; background:var(--surface-2, #f6f3ee); }
  .reward-image img { width:100%; height:100%; object-fit:cover; display:block; }
  .reward-placeholder { font-size:64px; }
  .reward-coins { display:flex; flex-wrap:wrap; justify-content:center; gap:2px; font-size:20px; line-height:1; }
  .reward-coin.missing { filter:grayscale(1); opacity:.35; }
  .reward-coin.owned { filter:none; opacity:1; text-shadow:0 0 6px rgba(217,164,58,.6); }
  .reward-buy { margin-top:auto; }
  .task-tile .task-main { min-width:0; flex:1; display:flex; justify-content:center; flex-direction:column; gap:1px; }
  .task-tile .task-title { display:block; min-width:0; font-size:20px; line-height:1.05; font-weight:800; color:#1f2a32; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; letter-spacing:-.3px; }
  .task-tile.is-available .task-title { color:#11222b; }
  .task-tile .task-meta { font-size:11px; color:#8d98a3; line-height:1.1; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .task-tile.is-available .task-meta { color:#213745; font-weight:600; }
  .task-action { align-self:stretch; width:56px; min-width:56px; padding:0; border-radius:999px; border:1px solid #f1d9bf; background:color-mix(in srgb,var(--surface) 90%,#fff); color:#d38a52; font-size:20px; box-shadow:none; margin:0; }
  .task-tile.is-available .task-action { border-color:#1f6f98; color:#1f6f98; }
  .status-active .status-pill, .status-pill.status-active { background:color-mix(in srgb,var(--green) 16%,var(--surface)); color:var(--green); }
  .status-upcoming .status-pill, .status-pill.status-upcoming { background:color-mix(in srgb,#64748b 16%,var(--surface)); color:#64748b; }
  .status-late .status-pill, .status-pill.status-late, .status-expired .status-pill, .status-pill.status-expired { background:color-mix(in srgb,#b33930 14%,var(--surface)); color:#b33930; }
  .status-retry .status-pill, .status-pill.status-retry { background:color-mix(in srgb,var(--orange) 16%,var(--surface)); color:var(--orange); }
  .status-done .status-pill, .status-pill.status-done { background:color-mix(in srgb,var(--green) 22%,var(--surface)); color:var(--green); }
  .task-tile.status-done { opacity:.78; }
  .task-tile.status-late,.task-tile.status-expired { border-color:#f0c5c5; background:#fff2f2; }
  .task-tile.status-retry { border-color:#f0d5ba; background:#fff6ef; }
  .chores-manage-panel { margin:0 0 14px; padding:14px; border:1px solid #e8dccf; background:#fff9f2; display:grid; gap:12px; }
  .manage-actions { display:flex; gap:10px; flex-wrap:wrap; }
  .manage-existing { background:#fff; border:1px solid #ebdfd2; border-radius:12px; padding:12px; }
  .manage-existing h3 { margin:0 0 10px; font-size:15px; }
  .manage-list { display:grid; gap:8px; }
  .manage-item { display:flex; align-items:center; justify-content:space-between; gap:10px; background:#fff8f1; border:1px solid #f0decb; border-radius:10px; padding:8px 10px; }
  .manage-item.routine { background:#eef9fc; border-color:#d4ebf2; }
  .manage-item .row-copy { min-width:0; }
  .manage-item .row-copy strong { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .manage-item .row-copy small { display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .manage-item-actions { display:flex; gap:6px; }
  .manage-pin-form { display:grid; gap:10px; grid-template-columns:1fr 1fr auto; align-items:end; }
  .manage-pin-form > button { align-self:end; }
  .confetti-overlay { position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden; }
  .confetti-piece { position:absolute; top:-10vh; font-size:30px; animation:confetti-fall 2s linear infinite; will-change:transform; }
  .streamer-piece { position:absolute; top:-14vh; width:8px; height:46px; border-radius:4px; animation:streamer-fall 2.2s linear infinite; will-change:transform; }
  @keyframes confetti-fall { 0% { transform:translateY(0) rotate(0deg); opacity:0; } 8% { opacity:1; } 100% { transform:translateY(125vh) rotate(340deg); opacity:1; } }
  @keyframes streamer-fall { 0% { transform:translateY(0) rotate(-14deg); opacity:0; } 8% { opacity:1; } 50% { transform:translateY(62vh) rotate(16deg); } 100% { transform:translateY(130vh) rotate(-12deg); opacity:1; } }
  .coin-overlay { position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden; display:grid; place-items:center; }
  .coin-rain-piece { position:absolute; top:-10vh; font-size:26px; animation:coin-rain-fall 1.8s linear infinite; will-change:transform; }
  @keyframes coin-rain-fall { 0% { transform:translateY(0) rotate(0deg); opacity:0; } 10% { opacity:1; } 100% { transform:translateY(125vh) rotate(260deg); opacity:1; } }
  .coin-hero { font-size:48px; animation:coin-hero-spin 2.6s ease-out forwards; will-change:transform; filter:drop-shadow(0 10px 24px rgba(24,18,12,.35)); }
  @keyframes coin-hero-spin { 0% { transform:scale(.05) rotateY(0deg); opacity:0; } 15% { opacity:1; } 55% { transform:scale(4.2) rotateY(1080deg); } 85% { transform:scale(4.2) rotateY(1080deg); opacity:1; } 100% { transform:scale(4.6) rotateY(1080deg); opacity:0; } }
  .points-runup { position:fixed; left:50%; bottom:22px; transform:translateX(-50%); z-index:1000; width:min(92vw,560px); background:#fff; border:1px solid #e6d9ca; border-radius:14px; box-shadow:0 12px 28px rgba(24, 18, 12, .18); padding:10px 12px; display:grid; gap:8px; }
  .points-runup-person { display:flex; align-items:center; gap:8px; }
  .points-runup-person .avatar { width:26px; height:26px; min-width:26px; }
  .points-runup-track { width:100%; height:11px; background:#f4ebdf; border-radius:999px; overflow:hidden; }
  .points-runup-fill { height:100%; background:linear-gradient(90deg,#f3ab66,#ce7238); transition:width .08s linear; }
  .points-runup-values { display:flex; align-items:baseline; justify-content:space-between; }
  .points-runup-values span { font-size:24px; font-weight:800; color:#2d2a27; line-height:1; }
  .points-runup-values small { color:#86796e; font-size:11px; }
  .picker-dialog { max-width:560px; }
  .face-picker { display:grid; grid-template-columns:repeat(auto-fit,minmax(120px,1fr)); gap:12px; }
  .face-option { display:flex; flex-direction:column; align-items:center; gap:8px; min-height:120px; border-radius:14px; }
  .face-option .avatar { width:72px; height:72px; min-width:72px; font-size:24px; }
  @media(max-width:950px) { .person-task-grid { grid-template-columns:minmax(0,1fr); } .manage-pin-form { grid-template-columns:1fr; } .manage-item { flex-direction:column; align-items:flex-start; } .manage-item-actions { align-self:flex-end; } .points-runup { bottom:max(14px,env(safe-area-inset-bottom)); } }
  progress::-webkit-progress-bar { background:var(--soft); }
  progress::-webkit-progress-value { background:var(--orange); border-radius:5px; }
  progress::-moz-progress-bar { background:var(--orange); }
  .score-row>strong { font-size:15px; }
  .score-row>strong>small { display:block; font-size:10px; color:var(--muted); font-weight:400; }
  .prior-winner { display:flex; align-items:center; gap:12px; padding:16px; border-radius:9px; background:var(--orange-soft); margin-top:24px; font-size:12px; }
  .prior-winner>span { font-size:25px; color:var(--orange); }
  .prior-winner p { margin:4px 0 0; color:var(--muted); font-size:11px; }
  .history { margin-top:23px; }
  .compact-row { display:flex; align-items:center; gap:12px; padding:13px 0; border-bottom:1px solid var(--line); }
  .compact-row:last-child { border-bottom:0; }
  .compact-row>time { font-size:11px; color:var(--muted); }
  .compact-row>strong { font-size:12px; }
  .compact-row button { font-size:11px; }
  .all-chores { margin-top:20px; }
  summary { cursor:pointer; font-weight:600; }
  .recipe-toolbar { display:flex; gap:15px; align-items:flex-end; margin:22px 0; }
  .search-label { flex:1; max-width:430px; }
  .recipe-toolbar>label:not(.search-label) { min-width:180px; }
  .recipe-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(250px,1fr)); gap:22px; }
  .recipe-grid>.empty { grid-column:1/-1; }
  .recipe-card { display:block; padding:0; overflow:hidden; text-align:left; border-radius:14px; box-shadow:var(--shadow); }
  .recipe-card>img,.recipe-placeholder { width:100%; height:175px; object-fit:cover; background:var(--soft); }
  .recipe-placeholder { display:flex; align-items:center; justify-content:center; flex-direction:column; color:var(--green); font-size:62px; font-weight:400; }
  .recipe-placeholder span { font-size:9px; letter-spacing:2px; margin-top:4px; }
  .recipe-card:nth-child(3n+2) .recipe-placeholder { background:var(--orange-soft); color:var(--orange); }
  .recipe-card-copy { padding:20px; }
  .recipe-card h3 { margin:8px 0 7px; font-size:20px; }
  .recipe-card .muted { font-size:12px; }
  .tags { display:flex; flex-wrap:wrap; gap:6px; margin:10px 0 0; }
  .tags>span { background:var(--soft); color:var(--muted); padding:4px 8px; border-radius:5px; font-size:10px; font-weight:450; }
  .recipe-hero { display:grid; grid-template-columns:330px 1fr; align-items:center; gap:36px; margin:26px 0; }
  .recipe-hero>img,.recipe-hero-art { width:100%; height:250px; object-fit:cover; border-radius:15px; }
  .recipe-hero-art { display:grid; place-items:center; background:var(--orange-soft); color:var(--orange); font-size:100px; }
  .recipe-hero h2 { margin:10px 0; font-size:34px; letter-spacing:-1px; }
  .recipe-hero .primary { margin-top:15px; }
  .recipe-detail-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:25px; align-items:start; }
  .book-button { color:var(--orange); border-color:color-mix(in srgb,var(--orange) 45%,var(--line)); }
  .recipe-list-heading { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:6px 14px; margin:0 0 14px; }
  .recipe-list-heading .muted { font-size:12px; }
  .recipe-book-teaser { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:16px; margin-top:22px; }
  .recipe-book-teaser p { margin:4px 0 0; font-size:13px; }
  .recipe-book { scroll-margin-top:12px; }
  .book-nav { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px; }
  .book-nav.bottom { margin-top:18px; }
  .book-position { min-width:128px; text-align:center; font-size:12px; color:var(--muted); font-variant-numeric:tabular-nums; }
  .book { perspective:2400px; border-radius:20px; touch-action:pan-y; }
  .book:focus-visible { outline:3px solid var(--orange); outline-offset:4px; }
  .book-spread { position:relative; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); min-height:580px; border-radius:20px; box-shadow:var(--shadow); }
  .book-spread::after { content:""; position:absolute; top:0; bottom:0; left:50%; width:56px; transform:translateX(-50%); background:linear-gradient(90deg,transparent,rgba(60,40,20,.06) 40%,rgba(60,40,20,.17) 50%,rgba(60,40,20,.06) 60%,transparent); pointer-events:none; }
  .book.single .book-spread { grid-template-columns:minmax(0,1fr); min-height:460px; }
  .book.single .book-spread::after { display:none; }
  .book-page { display:flex; flex-direction:column; min-width:0; padding:36px 40px 18px; background:var(--surface); border:1px solid var(--line); overflow-wrap:anywhere; }
  .book-page.left { border-right:0; border-radius:20px 0 0 20px; transform-origin:right center; }
  .book-page.right { border-left:0; border-radius:0 20px 20px 0; transform-origin:left center; }
  .book.single .book-page { border:1px solid var(--line); border-radius:20px; }
  .book-page-body { flex:1; min-width:0; }
  .book-page-number { margin-top:22px; text-align:center; font-size:11px; letter-spacing:1px; color:var(--muted); }
  .book-page h2 { margin:8px 0 6px; font-size:28px; letter-spacing:-.8px; }
  .book-page h3 { margin:24px 0 10px; }
  .book-page .eyebrow+h3 { margin-top:8px; }
  .book-photo { display:block; width:100%; height:210px; margin-bottom:20px; object-fit:cover; border-radius:14px; background:var(--soft); }
  .book-ingredients { list-style:none; margin:0; padding:0; }
  .book-ingredients li { padding:9px 0; border-bottom:1px solid var(--line); font-size:13px; }
  .book-cover .book-page-body,.book-chapter .book-page-body { display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
  .book-page.book-cover { background:linear-gradient(150deg,#c85a23,#8f3414); border-color:#8f3414; color:#fff; }
  .book-cover .eyebrow,.book-cover p { color:rgba(255,255,255,.84); }
  .book-cover h2 { margin:14px 0 8px; font-size:42px; letter-spacing:-1.4px; }
  .book-cover-symbol { margin-bottom:22px; font-size:88px; line-height:1; }
  .book-chapter h2 { margin:12px 0 8px; font-size:36px; letter-spacing:-1.1px; }
  .book-index { list-style:none; margin:14px 0 0; padding:0; }
  .book-index-entry { width:100%; min-height:46px; padding:10px 6px; justify-content:flex-start; align-items:baseline; gap:10px; border:0; border-bottom:1px solid var(--line); border-radius:0; background:none; box-shadow:none; text-align:left; }
  .book-index-entry:hover:not(:disabled) { transform:none; }
  .book-index-title { display:flex; flex-direction:column; min-width:0; }
  .book-index-title small { font-size:11px; }
  .book-index-dots { flex:1; min-width:16px; border-bottom:2px dotted var(--line); transform:translateY(-4px); }
  .book-index-entry>.muted { font-size:12px; font-variant-numeric:tabular-nums; }
  .book-open { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin-top:24px; }
  .book-open .muted { font-size:12px; }
  .book-spread.turn-next .book-page.left { animation:book-turn-next .5s cubic-bezier(.3,.6,.3,1); }
  .book-spread.turn-prev .book-page.right { animation:book-turn-prev .5s cubic-bezier(.3,.6,.3,1); }
  .book-spread.turn-next .book-page.right,.book-spread.turn-prev .book-page.left { animation:book-reveal .5s ease; }
  .book.single .book-spread.turn-next .book-page { animation:book-slide-next .3s ease; }
  .book.single .book-spread.turn-prev .book-page { animation:book-slide-prev .3s ease; }
  @keyframes book-turn-next { from { transform:rotateY(-88deg); filter:brightness(.82); } to { transform:none; filter:none; } }
  @keyframes book-turn-prev { from { transform:rotateY(88deg); filter:brightness(.82); } to { transform:none; filter:none; } }
  @keyframes book-reveal { from { opacity:.3; } to { opacity:1; } }
  @keyframes book-slide-next { from { opacity:0; transform:translateX(18px); } to { opacity:1; transform:none; } }
  @keyframes book-slide-prev { from { opacity:0; transform:translateX(-18px); } to { opacity:1; transform:none; } }
  @media(max-width:700px) { .book-page { padding:26px 22px 14px; } .book-page h2 { font-size:24px; } .book-cover h2 { font-size:34px; } .book-chapter h2 { font-size:29px; } .book-photo { height:190px; } .book-nav button { font-size:12px; } .book-position { min-width:104px; } }
  .ingredient-panel>.muted { font-size:12px; }
  .ingredient-editor { display:flex; flex-direction:column; gap:10px; min-width:0; }
  .ingredient-edit-row { display:grid; grid-template-columns:minmax(65px,1fr) minmax(75px,1fr) minmax(100px,2fr) auto; gap:8px; align-items:end; }
  .ingredient-edit-row label, .ingredient-edit-row input { min-width:0; width:100%; }
  .ingredient-parts { display:grid; grid-template-columns:minmax(38px,auto) minmax(42px,auto) minmax(0,1fr); gap:8px; align-items:baseline; }
  .ingredient-parts span { overflow-wrap:anywhere; }
  .serving-control { display:flex; align-items:center; gap:4px; }
  .serving-control input { width:65px; text-align:center; padding:7px 4px; }
  .serving-control button { padding:5px 10px; }
  .ingredient-row { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:15px 0; border-bottom:1px solid var(--line); font-size:12px; }
  .ingredient-row>.check { flex:1; }
  .ingredient-row select { width:120px; font-size:11px; padding:6px; }
  .ingredient-panel>.primary { margin-top:20px; }
  .method-panel h3 { margin:8px 0 20px; }
  .method-panel ol,.book-steps { counter-reset:steps; list-style:none; padding:0; margin:0; }
  .method-panel li,.book-steps li { counter-increment:steps; display:flex; gap:15px; padding:17px 0; border-bottom:1px solid var(--line); white-space:pre-line; }
  .method-panel li:before,.book-steps li:before { content:counter(steps); display:inline-grid; place-items:center; width:29px; height:29px; min-width:29px; border-radius:50%; background:var(--orange-soft); color:var(--orange); font-weight:700; font-size:12px; }
  .book-steps li { padding:13px 0; font-size:13px; }
  .settings-intro { margin-bottom:26px; }
  .settings-intro h2 { margin:8px 0; }
  .people-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(330px,1fr)); gap:15px; }
  .people-grid>.empty { grid-column:1/-1; }
  .person-card { display:flex; align-items:center; gap:13px; padding:18px; }
  .person-card>.avatar { width:43px; height:43px; min-width:43px; font-size:14px; }
  .person-card h3 { font-size:16px; }
  .person-card p { font-size:10px; margin:0; }
  .person-card small { font-size:10px; }
  .person-card button { font-size:11px; }
  .settings-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:23px; margin-top:28px; align-items:start; }
  .settings-grid h3 { margin:9px 0; }
  dl { margin:19px 0; }
  dl>div { display:flex; gap:15px; padding:10px 0; border-bottom:1px solid var(--line); font-size:12px; }
  dt { min-width:110px; font-weight:600; }
  dd { margin:0; color:var(--muted); overflow-wrap:anywhere; }
  .theme-options { display:flex; gap:10px; margin:20px 0; }
  .theme-options>button { flex:1; display:flex; flex-direction:column; padding:15px 8px; }
  .theme-options>button>span { font-size:25px; font-weight:400; }
  .theme-options>button.active { color:var(--orange); border-color:var(--orange); background:var(--orange-soft); }
  .editor-dialog { color:var(--text); background:var(--surface); border:1px solid var(--line); border-radius:18px; box-shadow:0 25px 100px #0004; width:620px; max-width:calc(100vw - 32px); max-height:calc(var(--full,100dvh) - 40px); padding:0; overflow:auto; }
  .editor-dialog::backdrop { background:#11231c80; backdrop-filter:blur(3px); }
  .dialog-heading { padding:23px 25px; display:flex; align-items:center; gap:20px; justify-content:space-between; border-bottom:1px solid var(--line); position:sticky; top:0; background:var(--surface); z-index:2; }
  .dialog-heading h2 { margin-top:5px; font-size:23px; overflow-wrap:anywhere; }
  .dialog-heading>.icon-button { border:0; color:var(--muted); font-size:28px; }
  .editor-dialog>.banner { margin:15px 24px 0; }
  .dialog-content { padding:24px; }
  .app [hidden] { display:none !important; }
  .notify-box { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
  .notify-box>.full { grid-column:1 / -1; }
  .form-fields details>summary { cursor:pointer; font-weight:600; padding:6px 0; }
  .aisle { margin:12px 0 0; font-size:11px; font-weight:650; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
  .meal-choices { display:grid; gap:12px; }
  .frame-users { display:grid; grid-template-columns:repeat(auto-fill,minmax(170px,1fr)); gap:4px 14px; } .frame-users .check { min-height:40px; } .idle-choice+.toolbar-actions { margin-top:12px; }
  .idle-choice { display:grid; gap:6px; margin-top:16px; }
  .device-row .check { flex:1; }
  .folder-path { display:flex; align-items:center; flex-wrap:wrap; gap:6px; }
  .folder-list { display:grid; gap:8px; max-height:40vh; overflow:auto; }
  .folder-list button { text-align:left; justify-content:flex-start; border-radius:12px; }
  dialog.photo-frame { width:100vw; height:var(--full,100vh); max-width:none; max-height:none; margin:0; padding:0; border:0; border-radius:0; background:#111; color:#fff; overflow:hidden; cursor:pointer; animation:none; }
  .photo-frame img { position:absolute; inset:0; width:100%; height:100%; }
  .frame-back { object-fit:cover; filter:blur(30px) brightness(.5); transform:scale(1.1); }
  .frame-photo { object-fit:contain; }
  .frame-info { position:absolute; inset:auto 0 0; display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px 40px; padding:80px 32px 28px; background:linear-gradient(transparent,#000c); font-size:20px; text-shadow:0 1px 4px #000; }
  .frame-info>div { display:grid; gap:4px; }
  .frame-clock { font-size:clamp(48px,9vw,96px); line-height:1; font-weight:600; font-variant-numeric:tabular-nums; }
  .frame-info ul { list-style:none; margin:0; padding:0; display:grid; gap:8px; }
  .frame-info li { display:flex; align-items:center; gap:10px; }
  .device-row { grid-column:1 / -1; display:flex; align-items:center; gap:12px; flex-wrap:wrap; }
  .device-row strong { flex:1 1 110px; min-width:0; }
  .device-row select { flex:2 1 190px; min-width:0; }
  .form-fields { padding:24px; border:0; margin:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; min-width:0; }
  .form-fields fieldset { border:1px solid var(--line); border-radius:10px; padding:15px; min-width:0; }
  .form-fields legend { font-size:12px; font-weight:600; padding:0 5px; }
  .form-field { display:flex; flex-direction:column; gap:6px; }
  .full { grid-column:1/-1; }
  .meal-title-field { position:relative; }
  .meal-title-suggestions { position:absolute; top:100%; left:0; right:0; z-index:5; margin:4px 0 0; padding:4px; list-style:none; background:var(--surface); border:1px solid var(--line); border-radius:10px; box-shadow:0 8px 20px rgba(0,0,0,.15); max-height:200px; overflow-y:auto; }
  .meal-title-suggestions li { margin:0; }
  .meal-title-suggestions button { width:100%; text-align:left; padding:8px 10px; border:0; background:none; border-radius:7px; font-size:13px; }
  .meal-title-suggestions button:hover, .meal-title-suggestions button:focus { background:var(--orange-soft); }
  .checkbox-group { display:flex; flex-wrap:wrap; gap:13px 20px; }
  .checkbox-group .check { font-size:12px; }
  .permissions { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; }
  .permissions label { text-transform:capitalize; font-size:11px; }
  .dialog-footer { padding:17px 24px; border-top:1px solid var(--line); display:flex; align-items:center; gap:10px; position:sticky; bottom:0; background:var(--surface); z-index:2; }
  .dialog-footer>.muted { margin-right:auto; font-size:11px; }
  .quick-menu { display:flex; flex-direction:column; gap:10px; }
  .quick-menu button { justify-content:flex-start; border:1px solid var(--line); padding:16px; text-align:left; border-radius:12px; }
  .quick-menu button>span:nth-child(2) { flex:1; }
  .quick-menu strong { display:block; font-size:14px; }
  .quick-menu small { display:block; color:var(--muted); font-weight:400; font-size:11px; margin-top:3px; }
  .quick-icon { width:40px; height:40px; display:grid; place-items:center; color:var(--orange); background:var(--orange-soft); border-radius:11px; font-size:23px; }
  .event-detail { display:flex; align-items:center; gap:18px; }
  .detail-date { border:1px solid var(--event-color); background:color-mix(in srgb,var(--event-color) 12%,var(--surface)); border-radius:10px; display:flex; align-items:center; flex-direction:column; padding:8px 18px; }
  .detail-date>span { font-size:12px; text-transform:uppercase; color:var(--muted); }
  .detail-date>strong { font-size:29px; }
  .event-description { white-space:pre-wrap; margin:25px 0; }
  .detail-actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:24px; }
  .detail-actions .danger { margin-left:auto; }
  .category-list { margin-top:20px; }
  .today-page.person-day-page { display:flex; flex-direction:column; gap:18px; }
  .today-member-strip.person-day-strip { display:flex; flex-direction:column; gap:12px; padding:16px 18px; border-radius:18px; border:1px solid var(--line); background:linear-gradient(180deg,var(--surface),color-mix(in srgb,var(--soft) 55%,var(--surface))); box-shadow:var(--shadow); }
  .person-day-head h3 { margin-top:4px; }
  .person-day-nav { display:flex; align-items:center; gap:10px; }
  .person-day-strip-avatars { display:flex; align-items:center; gap:8px; overflow:auto; padding:2px 2px 2px 0; scrollbar-width:none; }
  .person-day-strip-avatars::-webkit-scrollbar { display:none; }
  .person-day-strip-avatars .person-pick { min-width:auto; opacity:.65; flex:0 0 auto; }
  .person-day-strip-avatars .person-pick.active { opacity:1; }
  .person-day-strip-avatars .avatar { width:42px; height:42px; min-width:42px; }
  .person-day-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:18px; }
  .person-day-grid .surface { display:flex; flex-direction:column; gap:4px; }
  .person-day-grid .surface>.primary { margin-top:auto; align-self:flex-start; }
  .person-day-grid .agenda-event { width:100%; }
  .person-day-grid .compact-row { padding:9px 0; }
  .person-day-grid .compact-row.done { opacity:.55; text-decoration:line-through; }
  .person-day-grid .eyebrow { margin-top:12px; }
  .journal-excerpt { display:-webkit-box; -webkit-line-clamp:3; -webkit-box-orient:vertical; overflow:hidden; }
  .journal-feed { display:flex; flex-direction:column; gap:16px; margin-top:22px; }
  .journal-entry { display:flex; gap:20px; align-items:flex-start; --event-color:var(--orange); }
  .journal-body { flex:1; min-width:0; }
  .journal-body p { white-space:pre-wrap; }
  .journal-photos { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:8px; margin:12px 0; }
  .journal-photos img { width:100%; height:140px; object-fit:cover; border-radius:10px; }
  .journal-actions { display:flex; gap:6px; }
  .import-row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin:12px 0; }
  .import-row input { flex:1; min-width:220px; }
  .birthday-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:16px; }
  .birthday-card { display:flex; align-items:center; gap:14px; border-left:5px solid var(--person-color); }
  .birthday-card .avatar { width:46px; height:46px; min-width:46px; font-size:15px; }
  .birthday-card.today { background:var(--orange-soft); }
  .countdown { white-space:nowrap; color:var(--orange); }
  .list-tools .check { flex-direction:row; align-items:center; }
  @media(min-width:1600px) { .month-cell { min-height:145px; } .calendar-shell { grid-template-columns:minmax(0,1fr) 280px; } .calendar-shell.overview-left { grid-template-columns:280px minmax(0,1fr); } .calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); } }
  @media(max-width:1200px) { .sidebar { width:190px; min-width:190px; padding:25px 12px 15px; } .quick-add { width:100%; font-size:12px; margin:8px 4px 12px; } .workspace { width:calc(100% - 190px); } .topbar { padding:24px; } main { padding:0 24px 30px; } .calendar-shell,.calendar-shell.overview-left,.calendar-shell.overview-bottom { grid-template-columns:minmax(0,1fr); } .calendar-shell .agenda { order:2; } .agenda-events { display:grid; grid-template-columns:repeat(auto-fit,minmax(180px,1fr)); gap:12px; margin:15px 0; } .agenda-event { margin:0; } .agenda>.primary { width:auto; } .agenda .empty { grid-column:1/-1; } .month-cell { min-height:118px; } .shopping-layout { grid-template-columns:minmax(0,1fr) 220px; } .chore-layout { grid-template-columns:minmax(0,1fr) 285px; } .meal-grid { overflow-x:auto; grid-template-columns:repeat(7,minmax(140px,1fr)); padding-bottom:8px; } }
  @media(max-width:950px) { .sidebar { width:170px; min-width:170px; } .quick-add { width:100%; margin:8px 2px 12px; } .workspace { width:calc(100% - 170px); } .brand { font-size:15px; gap:7px; } .brand-symbol { width:34px; height:38px; font-size:26px; } .sidebar nav button { font-size:11px; gap:7px; } .sidebar>.eyebrow { font-size:8px; } .shopping-layout,.chore-layout,.settings-grid { grid-template-columns:minmax(0,1fr); } .shopping-list { padding:20px; } .chore-layout .leaderboard { order:2; } .leaderboard .score-row { margin:16px 0; } .recipe-detail-grid { grid-template-columns:minmax(0,1fr); } .recipe-hero { grid-template-columns:230px 1fr; gap:22px; } .recipe-hero>img,.recipe-hero-art { height:210px; } .recipe-hero h2 { font-size:28px; } .date-navigation h2 { font-size:19px; } .section-toolbar { gap:12px; } .recipe-toolbar { flex-wrap:wrap; } .search-label { min-width:220px; } }
  @media(max-width:700px) {
    .sidebar { display:none; } .quick-add { position:fixed; top:43px; left:auto; right:16px; width:auto; margin:0; z-index:45; } .app { max-width:100vw; overflow-x:hidden; } .workspace { width:100%; } .topbar { padding:23px 130px 21px 16px; align-items:flex-start; gap:10px; }
    .event-start { font-size:9px; }
    .mobile-nav { display:grid; grid-auto-flow:column; grid-auto-columns:minmax(62px,1fr); overflow-x:auto; scrollbar-width:none; position:fixed; bottom:0; left:0; right:0; padding:6px 4px max(6px,env(safe-area-inset-bottom)); background:var(--surface); border-top:1px solid var(--line); z-index:40; box-shadow:0 -3px 15px #00000014; -webkit-overflow-scrolling:touch; }
    .mobile-nav::-webkit-scrollbar { display:none; }
    .mobile-nav button { background:none; border:0; border-radius:8px; padding:4px 2px; flex-direction:column; gap:1px; color:var(--muted); font-size:9px; font-weight:500; min-height:50px; white-space:nowrap; } .mobile-nav button>span { font-size:21px; line-height:1.2; } .mobile-nav button.active { color:var(--orange); background:var(--orange-soft); }
    main { padding:0 14px calc(132px + env(safe-area-inset-bottom)); }
    .today-grid,.person-day-grid,.recipe-grid,.people-grid,.settings-grid { grid-template-columns:minmax(0,1fr); }
    .lock-screen { margin:0; }
    .surface,.section-toolbar,.toolbar-actions,.recipe-toolbar,.list-tools,.compact-row,.chore-card,.grocery-row { min-width:0; max-width:100%; }
    .section-toolbar,.toolbar-actions { flex-wrap:wrap; }
    .topbar h1,.topbar p,.surface h2,.surface h3,.row-copy,.row-copy * { overflow-wrap:anywhere; }
    img { max-width:100%; }
    .mobile-nav .ha-shell-menu { gap:6px; } .mobile-nav .ha-shell-menu>span:last-child { font-size:9px; line-height:1.2; }
    .time-scroll { max-height:calc(var(--full,100dvh) - 240px); } .time-calendar { min-width:calc(50px + var(--days) * 95px); }
    .surface { padding:18px; border-radius:12px; } .surface-heading { flex-wrap:wrap; margin-bottom:17px; } .surface-heading .primary { font-size:12px; } .surface-heading h2 { font-size:21px; } .list-tabs { gap:5px; } .list-tabs button { padding:7px 10px; font-size:11px; } .grocery-row { gap:8px; } .grocery-row .avatar { width:23px; height:23px; min-width:23px; font-size:8px; } .grocery-row .row-copy strong { font-size:13px; } .grocery-row .row-copy>.muted { font-size:10px; } .grocery-row .icon-button { min-width:28px; padding:4px; font-size:18px; } .list-tools { gap:12px; } .list-tools>.check { font-size:11px; } .list-tools>button { margin-left:0; } .meal-heading h2 { font-size:22px; } .meal-grid { gap:8px; grid-template-columns:repeat(7,145px); } .meal-slot { min-height:120px; }
    .chore-card { gap:9px; } .chore-card>.row-copy { min-width:140px; } .chore-symbol { width:34px; height:34px; } .chore-card>.primary { margin-left:43px; } .chore-card>.points-badge { margin-left:auto; } .compact-row { flex-wrap:wrap; } .compact-row>time { font-size:10px; } .history .compact-row>.row-copy { min-width:170px; } .recipe-grid { grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:12px; } .recipe-card>img,.recipe-placeholder { height:130px; } .recipe-placeholder { font-size:45px; } .recipe-placeholder>span { font-size:7px; letter-spacing:1px; } .recipe-card-copy { padding:14px; } .recipe-card h3 { font-size:17px; } .recipe-card .eyebrow { font-size:8px; letter-spacing:1px; } .recipe-card .muted { font-size:10px; } .recipe-card .tags>span { font-size:9px; } .recipe-toolbar { gap:10px; } .recipe-toolbar>label:not(.search-label) { min-width:150px; } .recipe-toolbar>button { font-size:11px; } .search-label { width:100%; max-width:none; min-width:100%; } .recipe-hero { grid-template-columns:1fr; gap:18px; } .recipe-hero>img,.recipe-hero-art { height:230px; } .recipe-hero h2 { font-size:29px; } .ingredient-row { gap:10px; } .ingredient-row select { width:110px; } .people-grid { grid-template-columns:minmax(0,1fr); } .person-card { padding:15px; gap:10px; } .person-card>.avatar { width:37px; height:37px; min-width:37px; } .person-card>.icon-button { padding:2px; min-width:25px; } .settings-grid { gap:16px; } .theme-options { gap:8px; } dl>div { font-size:11px; } dt { min-width:90px; }
    .editor-dialog { max-width:100%; width:100%; max-height:min(92dvh,var(--full,100dvh)); margin:auto 0 0; border-radius:20px 20px 0 0; border-bottom:0; } .dialog-heading { padding:21px 20px; } .dialog-heading h2 { font-size:21px; } .form-fields { padding:20px; grid-template-columns:1fr; gap:15px; } .form-fields .full { grid-column:auto; } .permissions,.notify-box { grid-template-columns:minmax(0,1fr); } .dialog-footer { padding:15px 20px max(15px,env(safe-area-inset-bottom)); flex-wrap:wrap; } .dialog-footer>.muted { max-width:170px; font-size:10px; } .dialog-content { padding:20px; } .event-detail h3 { font-size:15px; } .event-metadata dt { min-width:70px; } .quick-menu button { padding:15px 12px; } .quick-menu small { font-size:10px; } .detail-actions .danger { margin-left:0; }
  }
  @media(max-width:700px),(pointer:coarse) {
    .app button,.app input:not([type=checkbox]),.app select,.app textarea { min-height:44px; min-width:44px; }
    .app .event-chip { min-height:22px; min-width:0; }
    .app .mobile-nav button { min-height:50px; }
    .app .day-number { width:44px; min-width:44px; min-height:44px; position:relative; z-index:3; }
    .app .month-cell { padding-bottom:44px; }
    .app .cell-heading { position:static; justify-content:flex-start; }
    .app .date-add { display:inline-flex; position:absolute; right:0; bottom:0; width:44px; height:44px; opacity:1; z-index:3; padding:0; align-items:center; justify-content:center; font-size:20px; }
    .app .cell-events { z-index:4; }
    .app .month-grid,.app .weekday-row { min-width:322px; }
    .app .calendar-surface { overflow:auto; }
    .app .icon-button { min-width:44px; }
    .app .qty-stepper .icon-button { min-width:36px; min-height:36px; }
    .app .check { min-height:44px; }
    .app input[type=checkbox] { appearance:none; position:relative; display:grid; place-items:center; width:44px; min-width:44px; height:44px; min-height:44px; border:0; padding:0; background:transparent; border-radius:6px; }
    .app input[type=checkbox]:before { content:""; width:20px; height:20px; border:1px solid var(--muted); border-radius:4px; background:var(--surface); }
    .app input[type=checkbox]:checked:before { background:#c45013; border-color:#c45013; }
    .app input[type=checkbox]:checked:after { content:"✓"; position:absolute; color:white; font-size:17px; font-weight:700; }
    .app input[type=checkbox]:disabled { opacity:.5; }
  }
  @media(max-width:700px) {
    .qudoo-list .list-hero { padding:14px; grid-template-columns:1fr auto; grid-template-areas:"date actions" "people people" "weather weather"; }
    .qudoo-list .list-hero-date p { font-size:14px; }
    .qudoo-list .list-hero-date strong { font-size:34px; }
    .qudoo-list .list-hero-date span { font-size:20px; }
    .qudoo-list .list-hero-people { justify-content:flex-start; }
    .qudoo-list .list-hero-person .avatar { width:38px; height:38px; min-width:38px; }
    .qudoo-list .list-hero-weather strong { font-size:30px; }
    .qudoo-list .list-hero-weather span { font-size:16px; }
    .qudoo-list .list-day h3 { font-size:22px; padding:8px 10px; }
    .qudoo-list .list-day h3 small { font-size:16px; }
    .qudoo-list .list-event { grid-template-columns:120px 32px minmax(0,1fr) auto; font-size:18px; padding:10px; }
    .qudoo-list .list-event .event-time { font-size:18px; }
    .qudoo-list .list-event .event-type { width:28px; height:28px; font-size:16px; }
    .qudoo-list .list-event .event-copy .muted { font-size:14px; }
  }
  @media(hover:none) { .date-add { opacity:1; } }
  @media(prefers-reduced-motion:reduce) { *,*::before,*::after { animation:none!important; transition:none!important; scroll-behavior:auto!important; } }
`;
Mt("family-organizer-bar"), _n("family-organizer-doorbell");
var Ji = "family-organizer-babycam";
Jn(Ji);
function Yi(e) {
	try {
		return new Set(JSON.parse(localStorage.getItem(e) || "[]"));
	} catch {
		return /* @__PURE__ */ new Set();
	}
}
function Xi(e, t) {
	localStorage.setItem(e, JSON.stringify([...t]));
}
var Zi = [
	"people",
	"calendar",
	"groceries",
	"chores",
	"recipes",
	"contacts",
	"settings"
], Qi = [
	"manage_people",
	"manage_calendar_all",
	"manage_calendar_own",
	"manage_groceries",
	"manage_todos",
	"manage_meal_plan",
	"manage_chores",
	"complete_own_chores",
	"complete_any_chore",
	"manage_recipes",
	"manage_contacts",
	"manage_settings",
	"manage_calendar_sync",
	"view_finances"
], $i = [
	{
		id: "today",
		name: "Today",
		icon: "☀",
		subtitle: "Everything your family has going on, at a glance."
	},
	{
		id: "calendar",
		name: "Calendar",
		icon: "▦",
		subtitle: "A little less juggling. A little more together."
	},
	{
		id: "lists",
		name: "Lists",
		icon: "☑",
		subtitle: "To-do, shopping and grocery lists, all in one place."
	},
	{
		id: "recipes",
		name: "Meals",
		icon: "♧",
		subtitle: "Good food worth making again."
	},
	{
		id: "chores",
		name: "Tasks & Routines",
		icon: "✓",
		subtitle: "Small contributions. A happier home."
	},
	{
		id: "treasury",
		name: "Treasure Room",
		icon: "🏆",
		subtitle: "Trade your hard-earned coins for prizes."
	},
	{
		id: "finance",
		name: "Finance",
		icon: "€",
		subtitle: "What comes in, what goes out and what is left."
	},
	{
		id: "analysis",
		name: "Analysis",
		icon: "≋",
		subtitle: "Months and years next to each other."
	},
	{
		id: "contacts",
		name: "Contacts",
		icon: "♡",
		subtitle: "Addresses and birthdays in one place."
	},
	{
		id: "settings",
		name: "Settings",
		icon: "⚙",
		subtitle: "Make your organizer feel like home."
	}
], ea = [{
	id: "purchases",
	name: "Receipts",
	icon: "€",
	subtitle: "What was bought, and what it cost."
}], ta = {
	today: "mdi:weather-sunny",
	calendar: "mdi:calendar-month",
	lists: "mdi:format-list-checks",
	recipes: "mdi:silverware-fork-knife",
	chores: "mdi:checkbox-marked-circle-plus-outline",
	treasury: "mdi:treasure-chest",
	finance: "mdi:wallet",
	analysis: "mdi:finance",
	contacts: "mdi:account-multiple",
	settings: "mdi:cog"
}, na = {
	groceries: ["mdi:cart-outline", "var(--violet)"],
	shopping: ["mdi:shopping-outline", "var(--blue)"],
	todo: ["mdi:clipboard-check-outline", "var(--amber)"]
}, ra = {
	en: {
		settings: "Settings",
		shopping: "Shopping",
		lock: "Lock",
		unlock_title: "Unlock Family Organizer",
		unlock_text: "Choose your family profile and enter your PIN.",
		family_member: "Family member",
		pin: "PIN",
		unlock: "Unlock",
		retry: "Retry",
		try_again: "Try again",
		getting_together: "Getting your family together…",
		loading_copy: "Loading your calendar, lists and favorite recipes.",
		save: "Save",
		cancel: "Cancel",
		close_dialog: "Close dialog",
		delete: "Delete",
		saving: "Saving…",
		saving_changes: "Saving your changes…",
		yes: "Yes",
		no: "No",
		skip_content: "Skip to content",
		quick_add: "Quick add",
		family_sync: "YOUR FAMILY, IN SYNC",
		our_people: "OUR PEOPLE",
		family_starts: "Your family starts here.",
		made_together: "Made for everyday together.",
		could_not_load: "Couldn’t load your organizer",
		check_connection_permissions: "Check your connection and family permissions.",
		calendar_exported: "Calendar exported. Import the .ics file into any calendar app.",
		could_not_export_calendar: "Could not export the calendar",
		recipe_not_found: "Recipe not found",
		recipe_missing_access: "It may have been deleted or is no longer shared with you.",
		all_recipes: "All recipes",
		view_only: "You have a view-only account",
		ask_admin_permissions: "Ask a family administrator to adjust your permissions.",
		open_ha_navigation: "Open Home Assistant navigation",
		ha_menu: "HA menu",
		home_assistant: "Home Assistant",
		role_parent: "Parent",
		role_child: "Child",
		role_admin: "Family administrator",
		permission_overrides: "permission overrides",
		ha_linked: "HA account linked",
		ha_not_linked: "No HA account linked",
		unassigned: "Unassigned",
		unknown_error: "Unexpected error"
	},
	nl: {
		settings: "Instellingen",
		shopping: "Boodschappen",
		lock: "Vergrendel",
		unlock_title: "Ontgrendel Family Organizer",
		unlock_text: "Kies je familieprofiel en voer je pincode in.",
		family_member: "Familielid",
		pin: "Pincode",
		unlock: "Ontgrendelen",
		retry: "Opnieuw",
		try_again: "Probeer opnieuw",
		getting_together: "Familieoverzicht laden…",
		loading_copy: "Je agenda, lijsten en recepten worden geladen.",
		save: "Opslaan",
		cancel: "Annuleren",
		close_dialog: "Dialoog sluiten",
		delete: "Verwijderen",
		saving: "Opslaan…",
		saving_changes: "Wijzigingen worden opgeslagen…",
		yes: "Ja",
		no: "Nee",
		skip_content: "Ga naar inhoud",
		quick_add: "Snel toevoegen",
		family_sync: "JULLIE GEZIN, IN SYNC",
		our_people: "ONZE MENSEN",
		family_starts: "Jullie gezin begint hier.",
		made_together: "Gemaakt voor elke dag samen.",
		could_not_load: "Organizer kon niet worden geladen",
		check_connection_permissions: "Controleer je verbinding en gezinsrechten.",
		calendar_exported: "Agenda geëxporteerd. Importeer het .ics-bestand in je agenda-app.",
		could_not_export_calendar: "Kon de agenda niet exporteren",
		recipe_not_found: "Recept niet gevonden",
		recipe_missing_access: "Het recept is verwijderd of niet meer met je gedeeld.",
		all_recipes: "Alle recepten",
		view_only: "Je account heeft alleen-lezen toegang",
		ask_admin_permissions: "Vraag een gezinsbeheerder om je rechten aan te passen.",
		open_ha_navigation: "Open Home Assistant-navigatie",
		ha_menu: "HA-menu",
		home_assistant: "Home Assistant",
		role_parent: "Ouder",
		role_child: "Kind",
		role_admin: "Gezinsbeheerder",
		permission_overrides: "rechten aangepast",
		ha_linked: "HA-account gekoppeld",
		ha_not_linked: "Geen HA-account gekoppeld",
		unassigned: "Niet toegewezen",
		unknown_error: "Onverwachte fout"
	}
}, ia = {
	en: {},
	nl: {
		"This recipe link is malformed. Showing your cookbook instead.": "Deze receptenlink is ongeldig. Je kookboek wordt getoond.",
		"Enter a 4 to 8 digit PIN.": "Voer een pincode van 4 tot 8 cijfers in.",
		"Incorrect PIN": "Onjuiste pincode",
		"Too many incorrect PIN attempts. Minutes to wait:": "Te vaak een onjuiste pincode ingevoerd. Aantal minuten wachten:",
		"This chore is already completed for today": "Deze klus is vandaag al afgevinkt",
		"This chore is not planned for today": "Deze klus staat vandaag niet gepland",
		"This calendar does not allow that change": "Deze agenda staat die wijziging niet toe",
		"The calendar reported an error:": "De agenda gaf een fout:",
		"Change the time or text of the whole series in the calendar itself": "Wijzig de tijd of tekst van de hele reeks in de agenda zelf",
		"Home Assistant has no AI yet that can look at photos": "Home Assistant heeft nog geen AI die foto’s kan bekijken. Stel die in bij Instellingen → AI voor foto’s",
		"This photo cannot be used": "Deze foto kan niet worden gebruikt",
		"The AI gave an answer that could not be used. Try again or choose another model": "Het antwoord van de AI was niet bruikbaar. Probeer het opnieuw of kies een ander model",
		"The AI took too long. Try again or choose a smaller model": "De AI deed er te lang over. Probeer het opnieuw of kies een kleiner model",
		"The AI reported an error:": "De AI gaf een fout:",
		"Fill in an address or choose a contact with an address": "Vul een adres in of kies een contact met een adres",
		"Add Waze Travel Time in Home Assistant, or fill in the travel time yourself": "Voeg Waze Travel Time toe in Home Assistant, of vul de reistijd zelf in",
		"No route found. Check the address or fill in the travel time yourself": "Geen route gevonden. Controleer het adres of vul de reistijd zelf in",
		"Grocery list not found": "Boodschappenlijst niet gevonden",
		"The notification could not be sent to this device": "De melding kon niet naar dit apparaat worden gestuurd",
		"You can only spend your own coins": "Je kunt alleen je eigen muntjes uitgeven",
		"This family member has no PIN yet": "Dit familielid heeft nog geen pincode",
		"User is not linked to a family person": "Gebruiker is niet gekoppeld aan een familielid",
		"Home Assistant user is already linked": "Deze Home Assistant-gebruiker is al gekoppeld",
		"The event must end after it starts.": "De afspraak moet eindigen na de start.",
		"Choose a recipe or enter a meal name.": "Kies een recept of voer een maaltijdnaam in.",
		"That meal slot is already planned. Edit it from the planner instead.": "Dit maaltijdslot is al ingepland. Bewerk het vanuit de planner.",
		"Enter at least one meal slot.": "Kies minimaal één maaltijdslot.",
		"Enter a valid language code, such as en, de or fr.": "Kies een geldige taalcode, zoals en of nl.",
		"Could not download the page": "Kon de pagina niet downloaden",
		"Could not download the image: the request timed out": "Kon de afbeelding niet downloaden: het duurde te lang",
		"Could not download the image": "Kon de afbeelding niet downloaden",
		"Could not save the image": "Kon de afbeelding niet opslaan",
		"The image is not a supported picture (JPEG, PNG, GIF, WebP or AVIF)": "De afbeelding heeft geen ondersteund formaat (JPEG, PNG, GIF, WebP of AVIF)",
		"The image is larger than": "De afbeelding is groter dan",
		"No recipe data was found on that page. Try copying it in manually.": "Er is geen receptdata gevonden op die pagina. Voeg het recept handmatig toe."
	}
}, aa = {
	Saved: "Opgeslagen",
	Edit: "Bewerken",
	Delete: "Verwijderen",
	Remove: "Verwijderen",
	Anyone: "Iedereen",
	Everyone: "Iedereen",
	"Family member": "Familielid",
	"Family members": "Familieleden",
	Notes: "Notities",
	Name: "Naam",
	Date: "Datum",
	Title: "Titel",
	Description: "Omschrijving",
	"Assigned to": "Toegewezen aan",
	"Share with the family": "Delen met het gezin",
	"All day": "Hele dag",
	"Not planned": "Niet gepland",
	"Done ✓": "Klaar ✓",
	pts: "ptn",
	servings: "porties",
	more: "meer",
	"Main navigation": "Hoofdnavigatie",
	"Mobile navigation": "Mobiele navigatie",
	"Dismiss notification": "Melding sluiten",
	Household: "Huishouden",
	"Keep in touch": "Contact houden",
	Discover: "Ontdekken",
	"App only": "Alleen app",
	Premium: "Premium",
	"Help & contact": "Hulp & contact",
	"Daily planning made calm": "Rustig en overzichtelijk plannen",
	"A calm, editorial home for everything your family needs.": "Een rustige, redactionele start voor alles wat je gezin nodig heeft.",
	"Calendar, daily planning and meals.": "Agenda, dagplanning en maaltijden.",
	"Groceries, todos and chores.": "Boodschappen, taken en klussen.",
	"Use the organizer on your own tablet or phone.": "Gebruik de organizer op je eigen tablet of telefoon.",
	"Tidy extras and calmer defaults.": "Handige extra's en rustiger standaardinstellingen.",
	"Questions, manuals and support.": "Vragen, handleidingen en support.",
	"Our family in one calm place": "Ons gezin op één rustige plek",
	Home: "Home",
	Shop: "Winkel",
	Support: "Support",
	"people. One shared home.": "mensen. Eén gedeeld thuis.",
	Welcome: "Welkom",
	"Copy from Home Assistant user": "Kopiëren van Home Assistant-gebruiker",
	"Don’t link a Home Assistant user": "Geen Home Assistant-gebruiker koppelen",
	"Keep profile picture in sync with Home Assistant": "Profielfoto synchroon houden met Home Assistant",
	"Only users that aren’t linked to another family member are listed. The name and profile picture are copied over.": "Alleen gebruikers die nog niet aan een ander familielid zijn gekoppeld worden getoond. De naam en profielfoto worden overgenomen.",
	"SHOPPING LIST": "BOODSCHAPPENLIJST",
	Groceries: "Boodschappen",
	"to buy": "te kopen",
	"in the basket": "in de mand",
	"Add item": "Item toevoegen",
	"Grocery lists": "Boodschappenlijsten",
	"Group by store": "Groeperen op winkel",
	"Clear bought": "Gekochte wissen",
	"Bought items cleared": "Gekochte items gewist",
	"No store": "Geen winkel",
	"Moved back to your list": "Terug op je lijst gezet",
	"Added to the basket": "In de mand gelegd",
	"A fresh start": "Een frisse start",
	"No items assigned to this person.": "Geen items toegewezen aan deze persoon.",
	"Add an item or send ingredients from a recipe.": "Voeg een item toe of stuur ingrediënten vanuit een recept.",
	"Add your first item": "Voeg je eerste item toe",
	"A LITTLE ORGANIZATION": "EEN BEETJE ORDE",
	"One list for every stop": "Eén lijst voor elke winkel",
	"Keep the supermarket, farmers’ market and pantry runs separate. Matching items merge automatically.": "Houd supermarkt, markt en voorraadkast gescheiden. Gelijke items worden automatisch samengevoegd.",
	"New list": "Nieuwe lijst",
	"Edit list": "Lijst bewerken",
	"Delete list": "Lijst verwijderen",
	"Deleting a list also removes its grocery items. Keep at least one list.": "Als je een lijst verwijdert, verdwijnen ook de items. Houd minimaal één lijst.",
	"What’s cooking?": "Wat eten we?",
	"Plan the week and shop recipe ingredients straight into this list.": "Plan de week en zet receptingrediënten direct op deze lijst.",
	"Meal planner & recipes →": "Maaltijdplanner & recepten →",
	Mark: "Markeer",
	bought: "gekocht",
	"Created by": "Gemaakt door",
	"a family member": "een familielid",
	"Not for this account": "Niet voor dit account",
	"A parent can change that in Settings, with the family member.": "Een ouder kan dat aanpassen in Instellingen, bij het gezinslid.",
	"LESS “WHAT’S FOR DINNER?”": "MINDER “WAT ETEN WE VANAVOND?”",
	"Your weekly meal plan": "Jullie weekmenu",
	"Previous meal week": "Vorige maaltijdweek",
	"Next meal week": "Volgende maaltijdweek",
	"This week": "Deze week",
	"Recipe →": "Recept →",
	"Plan meal": "Maaltijd plannen",
	on: "op",
	from: "van",
	breakfast: "ontbijt",
	lunch: "lunch",
	dinner: "diner",
	"TEAMWORK MAKES HOME WORK": "SAMENWERKEN LAAT HET THUIS WERKEN",
	"The chore board": "Het klussenbord",
	"New chore": "Nieuwe klus",
	"Chores for": "Klussen voor",
	scheduled: "gepland",
	completed: "afgerond",
	"Nice work!": "Goed gedaan!",
	Overdue: "Te laat",
	Due: "Uiterlijk",
	today: "vandaag",
	rotating: "roulerend",
	Complete: "Afronden",
	"Completions are recorded for today": "Afrondingen worden voor vandaag geregistreerd",
	"Chore completed. Thank you!": "Klus afgerond. Dankjewel!",
	"All clear for this day": "Alles gedaan voor deze dag",
	"Schedule a chore to share the load.": "Plan een klus om het werk te verdelen.",
	"Create a chore": "Klus maken",
	"You’re browsing another day. Chore completions are recorded for today only.": "Je bekijkt een andere dag. Klusafrondingen worden alleen voor vandaag geregistreerd.",
	"All scheduled chores": "Alle geplande klussen",
	"A FRIENDLY LITTLE COMPETITION": "EEN VRIENDELIJKE KLEINE COMPETITIE",
	"Family leaderboard": "Familieklassement",
	"Score period": "Scoreperiode",
	"This month": "Deze maand",
	points: "punten",
	"Meet your team": "Maak kennis met je team",
	"Add family members in Settings.": "Voeg familieleden toe in Instellingen.",
	"Last week’s star": "Ster van vorige week",
	"Last month’s star": "Ster van vorige maand",
	"A fresh start for everyone": "Een frisse start voor iedereen",
	"EVERY CONTRIBUTION COUNTS": "ELKE BIJDRAGE TELT",
	"Recent activity": "Recente activiteit",
	"Adjust points": "Punten aanpassen",
	"Manual adjustment": "Handmatige aanpassing",
	"Completed chore": "Afgeronde klus",
	"Your story starts here": "Jullie verhaal begint hier",
	"Completed chores and point adjustments will appear here.": "Afgeronde klussen en puntenaanpassingen verschijnen hier.",
	daily: "dagelijks",
	weekly: "wekelijks",
	monthly: "maandelijks",
	one_time: "eenmalig",
	interval: "interval",
	"THE FAMILY COOKBOOK": "HET GEZINSKOOKBOEK",
	"Favorites, all in one place": "Favorieten, allemaal op één plek",
	"Import from web": "Importeren van internet",
	"New recipe": "Nieuw recept",
	"Search recipes or tags": "Zoek recepten of tags",
	"Search recipes or tags…": "Zoek recepten of tags…",
	Category: "Categorie",
	"All categories": "Alle categorieën",
	"Manage categories": "Categorieën beheren",
	"FROM OUR KITCHEN": "UIT ONZE KEUKEN",
	"Family favorite": "Gezinsfavoriet",
	min: "min",
	"No recipes match": "Geen recepten gevonden",
	"Start your family cookbook": "Begin jullie gezinskookboek",
	"Save a favorite recipe, scale its servings and send ingredients to your lists.": "Bewaar een favoriet recept, pas de porties aan en stuur ingrediënten naar je lijsten.",
	"Add a recipe": "Recept toevoegen",
	"All recipes": "Alle recepten",
	"Edit recipe": "Recept bewerken",
	"FROM THE FAMILY COOKBOOK": "UIT HET GEZINSKOOKBOEK",
	Prep: "Voorbereiding",
	Cook: "Bereiding",
	"Plan this meal": "Deze maaltijd plannen",
	Ingredients: "Ingrediënten",
	"Decrease servings": "Minder porties",
	"Increase servings": "Meer porties",
	Servings: "Porties",
	"automatically scaled from": "automatisch omgerekend vanaf",
	"Check ingredients to send to your grocery lists.": "Vink ingrediënten aan om ze naar je boodschappenlijsten te sturen.",
	"List for": "Lijst voor",
	"ingredients sent to your grocery lists": "ingrediënten naar je boodschappenlijsten gestuurd",
	"Add selected to groceries": "Selectie aan boodschappen toevoegen",
	"LET’S MAKE SOMETHING GOOD": "LATEN WE IETS LEKKERS MAKEN",
	Method: "Bereidingswijze",
	"No instructions yet. Edit this recipe to add the method.": "Nog geen bereidingswijze. Bewerk dit recept om stappen toe te voegen.",
	"New category": "Nieuwe categorie",
	"Good morning": "Goedemorgen",
	"Good afternoon": "Goedemiddag",
	"Good evening": "Goedenavond",
	"A quiet calendar": "Een rustige agenda",
	event: "afspraak",
	events: "afspraken",
	chore: "klus",
	chores: "klussen",
	"to do": "te doen",
	turns: "wordt",
	"soon turns": "wordt binnenkort",
	"another year": "een jaar ouder",
	"today 🎉": "vandaag 🎉",
	in: "over",
	day: "dag",
	days: "dagen",
	"TODAY’S AGENDA": "AGENDA VAN VANDAAG",
	Calendar: "Agenda",
	"Open calendar →": "Agenda openen →",
	"Nothing scheduled today.": "Niets gepland vandaag.",
	"COMING UP": "BINNENKORT",
	"Add an event": "Afspraak toevoegen",
	"WHAT’S FOR DINNER?": "WAT ETEN WE VANAVOND?",
	Meals: "Maaltijden",
	"Meal planner →": "Maaltijdplanner →",
	SHOPPING: "BOODSCHAPPEN",
	"Shopping lists →": "Boodschappenlijsten →",
	"TO DO": "TAKEN",
	open: "open",
	"To-do lists →": "Takenlijsten →",
	"Nice, one less thing": "Mooi, weer één minder",
	"Add to-do": "Taak toevoegen",
	CHORES: "KLUSSEN",
	"Chore board →": "Klussenbord →",
	"No chores due today.": "Geen klussen voor vandaag.",
	"FAMILY JOURNAL": "GEZINSDAGBOEK",
	"Latest moment": "Laatste moment",
	"Journal →": "Dagboek →",
	"Write down something worth remembering.": "Schrijf iets op dat je wilt onthouden.",
	"New entry": "Nieuw item",
	"Need groceries instead?": "Toch boodschappen nodig?",
	"Record first words, big wins and ordinary days you don’t want to forget.": "Leg eerste woordjes, grote overwinningen en gewone dagen vast die je niet wilt vergeten.",
	"No entries for this family member yet.": "Nog geen items voor dit familielid.",
	"Write the first entry": "Schrijf het eerste item",
	Other: "Overig",
	"CELEBRATE TOGETHER": "SAMEN VIEREN",
	"Upcoming birthdays": "Aankomende verjaardagen",
	"Add a person": "Persoon toevoegen",
	"Today 🎉": "Vandaag 🎉",
	Tomorrow: "Morgen",
	"No birthdays yet": "Nog geen verjaardagen",
	"Add a birthday to each family member in Settings and we’ll count down for you.": "Voeg bij Instellingen een verjaardag toe aan elk familielid en wij tellen af.",
	"Family members without a birthday": "Familieleden zonder verjaardag",
	"Add birthday": "Verjaardag toevoegen",
	"FAMILY ORGANIZER": "FAMILY ORGANIZER",
	"Calendar event": "Agenda-afspraak",
	"Make time for what matters": "Maak tijd voor wat belangrijk is",
	"Shopping item": "Boodschap",
	"Remember it before you forget it": "Noteer het voor je het vergeet",
	"To-do": "Taak",
	"Get it off your mind and onto the list": "Uit je hoofd, op de lijst",
	"Planned meal": "Geplande maaltijd",
	"Give dinner a little direction": "Geef het avondeten richting",
	"Family chore": "Gezinsklus",
	"Share the load, celebrate the effort": "Verdeel het werk, vier de inzet",
	"Favorite recipe": "Favoriet recept",
	"Keep a good thing close": "Bewaar wat lekker is",
	"Journal entry": "Dagboekitem",
	"Save a moment worth remembering": "Bewaar een moment om te onthouden",
	"All to-dos on this list will also be removed.": "Alle taken op deze lijst worden ook verwijderd.",
	"All grocery items on this list will also be removed.": "Alle boodschappen op deze lijst worden ook verwijderd.",
	"Recipes are kept. Child categories move to the parent.": "Recepten blijven bewaard. Subcategorieën gaan naar de bovenliggende categorie.",
	"This removes the entire repeating event series.": "Hiermee verwijder je de hele herhalende reeks.",
	"This cannot be undone.": "Dit kan niet ongedaan worden gemaakt.",
	"this item": "dit item",
	"Does not repeat": "Herhaalt niet",
	"Every day": "Elke dag",
	"Every week": "Elke week",
	"Every month": "Elke maand",
	"Every year": "Elk jaar",
	"Keep existing:": "Huidige behouden:",
	"Event title": "Titel afspraak",
	Location: "Locatie",
	"Starts on": "Begint op",
	"Ends on (inclusive for all-day)": "Eindigt op (inclusief bij hele dag)",
	"Start time": "Starttijd",
	"End time": "Eindtijd",
	"All-day event (time fields are ignored)": "Hele dag (tijden worden genegeerd)",
	Repeat: "Herhalen",
	Reminder: "Herinnering",
	"Family default": "Gezinsstandaard",
	"No reminder": "Geen herinnering",
	"At start": "Bij aanvang",
	"5 minutes before": "5 minuten vooraf",
	"15 minutes before": "15 minuten vooraf",
	"30 minutes before": "30 minuten vooraf",
	"1 hour before": "1 uur vooraf",
	"2 hours before": "2 uur vooraf",
	"1 day before": "1 dag vooraf",
	"Item name": "Naam item",
	Quantity: "Aantal",
	Unit: "Eenheid",
	"cups, kg, packs…": "stuks, kg, pakken…",
	"Grocery list": "Boodschappenlijst",
	Store: "Winkel",
	"List name": "Naam lijst",
	"Default store": "Standaardwinkel",
	"What needs doing?": "Wat moet er gebeuren?",
	List: "Lijst",
	"Due date": "Deadline",
	"Recipe page URL": "URL van de receptpagina",
	"We read the recipe details most cooking sites publish, then let you review before saving.": "We lezen de receptgegevens die de meeste kooksites publiceren en laten je alles controleren voordat je opslaat.",
	"What happened?": "Wat is er gebeurd?",
	"First steps, a big win, a funny thing someone said…": "Eerste stapjes, een grote overwinning, iets grappigs dat iemand zei…",
	"Photo URLs (one per line)": "Foto-URL’s (één per regel)",
	"Points (negative to subtract)": "Punten (negatief om af te trekken)",
	Reason: "Reden",
	"Type to search your recipes…": "Zoek in recepten",
	"Recipe title": "Titel recept",
	"Tags (comma separated)": "Tags (gescheiden door komma’s)",
	"Image URL": "Afbeeldings-URL",
	"Base servings": "Basisporties",
	"Prep time (minutes)": "Voorbereidingstijd (minuten)",
	"Cook time (minutes)": "Bereidingstijd (minuten)",
	Categories: "Categorieën",
	"Ingredients (one per line: quantity, optional unit, name)": "Ingrediënten (één per regel: hoeveelheid, eventueel eenheid, naam)",
	"Method (one step per line)": "Bereidingswijze (één stap per regel)",
	"Category name": "Naam categorie",
	"Parent category": "Bovenliggende categorie",
	"Root category": "Hoofdcategorie",
	"Family color": "Gezinskleur",
	"Home Assistant user ID": "Home Assistant-gebruikers-ID",
	"Profile picture URL": "URL profielfoto",
	Birthday: "Verjaardag",
	"Role preset": "Rol",
	"Parent (all rights)": "Ouder (alle rechten)",
	"Child (limited rights)": "Kind (beperkte rechten)",
	"PIN code (4-8 digits)": "Pincode (4-8 cijfers)",
	"Enter new PIN to change": "Voer een nieuwe pincode in om te wijzigen",
	"Set a PIN": "Stel een pincode in",
	"Remove existing PIN for this family member": "Bestaande pincode van dit familielid verwijderen",
	"The user ID links this person’s Home Assistant account. Permission overrides take priority over their role preset.": "Het gebruikers-ID koppelt het Home Assistant-account van deze persoon. Aangepaste rechten gaan vóór de rol.",
	"Permission overrides": "Aangepaste rechten",
	"Use role preset": "Volg rol",
	Allow: "Toestaan",
	Deny: "Weigeren",
	"Appearance default": "Standaarduiterlijk",
	"Follow Home Assistant": "Volg Home Assistant",
	Light: "Licht",
	Dark: "Donker",
	"Day overview position": "Positie dagoverzicht",
	Left: "Links",
	Right: "Rechts",
	"Collapse day overview by default": "Dagoverzicht standaard inklappen",
	"Week starts": "Week begint op",
	Monday: "Maandag",
	Sunday: "Zondag",
	"Time format": "Tijdnotatie",
	"24 hour": "24 uur",
	"12 hour": "12 uur",
	"Default calendar view": "Standaard agendaweergave",
	Month: "Maand",
	Week: "Week",
	Day: "Dag",
	"Grocery default": "Standaard boodschappenlijst",
	"Weekly groceries": "Wekelijkse boodschappen",
	"Daily groceries": "Dagelijkse boodschappen",
	"Random list": "Willekeurige lijst",
	"Meal slots": "Maaltijdvakken",
	Breakfast: "Ontbijt",
	Lunch: "Lunch",
	Dinner: "Diner",
	"Stores (comma separated)": "Winkels (gescheiden door komma’s)",
	"Competition default": "Standaard competitie",
	Language: "Taal",
	"Calendar sync interval (minutes)": "Synchronisatie-interval agenda (minuten)",
	"Send event reminders": "Herinneringen voor afspraken sturen",
	"Default reminder (minutes before)": "Standaardherinnering (minuten vooraf)",
	"Notify service (e.g. mobile_app_phone)": "Notificatiedienst (bijv. mobile_app_phone)",
	"Leave empty for Home Assistant notifications": "Laat leeg voor Home Assistant-meldingen",
	"Daily agenda time (optional)": "Tijd dagelijkse agenda (optioneel)",
	"manage contacts": "contacten beheren",
	"manage people": "personen beheren",
	"manage calendar all": "hele agenda beheren",
	"manage calendar own": "eigen agenda beheren",
	"manage groceries": "boodschappen beheren",
	"manage todos": "taken beheren",
	"manage meal plan": "maaltijdplanning beheren",
	"manage chores": "klussen beheren",
	"complete own chores": "eigen klussen afronden",
	"complete any chore": "alle klussen afronden",
	"manage recipes": "recepten beheren",
	"manage journal": "dagboek beheren",
	"view finances": "uitgaven en bonnen bekijken",
	"manage settings": "instellingen beheren",
	"manage calendar sync": "agendasynchronisatie beheren"
}, oa = {
	today: {
		en: ["Today", "Everything your family has going on, at a glance."],
		nl: ["Vandaag", "Alles wat je gezin gepland heeft, in één oogopslag."]
	},
	calendar: {
		en: ["Calendar", "A little less juggling. A little more together."],
		nl: ["Agenda", "Minder gedoe. Meer samen."]
	},
	groceries: {
		en: ["Shopping", "From the weekly plan to the shopping basket."],
		nl: ["Boodschappen", "Van weekplanning naar boodschappenmand."]
	},
	todos: {
		en: ["To Do", "Lists for everything that isn’t groceries."],
		nl: ["Taken", "Lijstjes voor alles behalve boodschappen."]
	},
	recipes: {
		en: ["Meals", "Good food worth making again."],
		nl: ["Maaltijden", "Lekkere recepten om vaker te maken."]
	},
	chores: {
		en: ["Tasks & Routines", "Small contributions. A happier home."],
		nl: ["Taakjes & Routines", "Kleine bijdragen, een fijner thuis."]
	},
	lists: {
		en: ["Lists", "To-do, shopping and grocery lists, all in one place."],
		nl: ["Lijstjes", "Taken, boodschappen en winkellijstjes, allemaal op één plek."]
	},
	contacts: {
		en: ["Contacts", "Addresses and birthdays in one place."],
		nl: ["Contacten", "Adressen en verjaardagen op één plek."]
	},
	treasury: {
		en: ["Treasure Room", "Trade your hard-earned coins for prizes."],
		nl: ["Schatkamer", "Wissel je verdiende muntjes in voor prijzen."]
	},
	finance: {
		en: ["Finance", "What comes in, what goes out and what is left."],
		nl: ["Financiën", "Wat er binnenkomt, wat eruit gaat en wat er over is."]
	},
	analysis: {
		en: ["Analysis", "Months and years next to each other."],
		nl: ["Analyse", "Maanden en jaren naast elkaar."]
	},
	purchases: {
		en: ["Receipts", "What was bought, and what it cost."],
		nl: ["Bonnen", "Wat er gekocht is, en wat het kostte."]
	},
	settings: {
		en: ["Settings", "Make your organizer feel like home."],
		nl: ["Instellingen", "Maak je organizer helemaal van jullie."]
	}
}, $ = class extends j {
	constructor(...e) {
		super(...e), this.page = "today", this.data = {}, this.selectedDay = F(/* @__PURE__ */ new Date()), this.calendarView = "list", this.personFilter = /* @__PURE__ */ new Set(), this.listId = "default", this.groceryAssignee = "", this.groupAisles = localStorage.getItem("family-organizer-group-aisles") !== "false", this.idleMinutes = Number(localStorage.getItem("family-organizer-idle-minutes")) || 0, this.contactQuery = "", this.travelResult = "", this.scanning = !1, this.offers = {}, this.restock = {}, this.framePhotos = localStorage.getItem("family-organizer-idle-photos") || "", this.askedUsers = !1, this.askedDevices = !1, this.folderPath = [], this.lastActivity = Date.now(), this.noteActivity = () => {
			this.lastActivity = Date.now();
		}, this.mealWeek = 0, this.scorePeriod = "week", this.recipeSearch = "", this.recipeCategory = "", this.recipeId = "", this.recipeBook = !1, this.recipeFromBook = !1, this.bookPage = 0, this.bookSingle = !1, this.servings = {}, this.selectedIngredients = {}, this.routes = {}, this.look = Pi(), this.kiosk = new On(this, () => this._hass), this.sweetHome = _i(), this.error = "", this.calendarOverlay = null, this.hiddenCalendarSources = Yi("family-organizer-hidden-calendar-sources"), this.hiddenCalendarCategories = Yi("family-organizer-hidden-calendar-categories"), this.notice = "", this.pinPersonId = localStorage.getItem("family-organizer-person-id") || "", this.todayPersonId = localStorage.getItem("family-organizer-today-person-id") || "", this.settingsPinPersonId = localStorage.getItem("family-organizer-settings-person-id") || "", this.settingsUnlocked = !1, this.loading = !0, this.saving = !1, this.ingredientDraft = [], this.mealTitleQuery = "", this.haUsers = [], this.calendarSearch = "", this.celebrate = !1, this.coinCelebration = !1, this.choresManageOpen = !1, this.choresManageUnlocked = !1, this.choresPinPersonId = localStorage.getItem("family-organizer-chores-person-id") || "", this.treasuryManageOpen = !1, this.treasuryManageUnlocked = !1, this.treasuryPersonId = "", this.babycam = {}, this.subscribing = !1, this.initialized = !1, this.loadSequence = 0, this.bookTurn = "", this.bookPageCount = 0, this.bookMedia = window.matchMedia("(max-width:900px)"), this.syncBookLayout = () => {
			this.bookTurn = "", this.bookSingle = this.bookMedia.matches;
		}, this.bookTouchStart = {
			passive: !0,
			handleEvent: (e) => {
				let t = e.touches[0];
				this.bookTouch = e.touches.length === 1 ? {
					x: t.clientX,
					y: t.clientY
				} : void 0;
			}
		}, this.bookTouchEnd = {
			passive: !0,
			handleEvent: (e) => {
				let t = this.bookTouch, n = e.changedTouches[0];
				if (this.bookTouch = void 0, !t || !n) return;
				let r = n.clientX - t.x, i = n.clientY - t.y;
				Math.abs(r) > 60 && Math.abs(r) > Math.abs(i) * 2 && this.turnBook(r < 0 ? 1 : -1);
			}
		}, this.babycamChanged = () => {
			this.toggleAttribute("babycam", zn()), zn() && this.frame && this.stopFrame(), this.requestUpdate();
		}, this.openBabycam = () => {
			let e = kn(this.babycam);
			e && this._hass && Hn(Ji, this._hass, {
				camera: e,
				language: this.locale
			});
		}, this.syncLook = () => {
			this.look = Pi(this.settingsData);
		}, this.readRoute = () => {
			let e = ut(location.hash);
			e && (this.page = e.page, this.showRecipeRoute(e.recipeId), this.lockPin(), e.malformed && (this.notice = this.tm("This recipe link is malformed. Showing your cookbook instead.")));
		};
	}
	set hass(e) {
		let t = !this._hass;
		this._hass = e, t && (this.isConnected && Un(Ji, e), this.kiosk.apply(), this.load(), this.findSweetHome(), this.loadHome()), this.requestUpdate();
	}
	connectedCallback() {
		super.connectedCallback(), window.addEventListener("hashchange", this.readRoute), this.syncLook(), this.stopBabycam = Bn(this.babycamChanged), this.babycamChanged(), this._hass && Un(Ji, this._hass), this.stopLook = Ii(this.syncLook), this.kiosk.connect(), this.bookMedia.addEventListener("change", this.syncBookLayout), this.syncBookLayout();
		for (let e of [
			"pointerdown",
			"keydown",
			"wheel",
			"touchmove"
		]) window.addEventListener(e, this.noteActivity, { passive: !0 });
		this.idleTimer = window.setInterval(() => this.checkIdle(), 15e3), this.readRoute(), this._hass && (this.load(), this.findSweetHome(), this.loadHome());
	}
	async loadHome() {
		if (this.homePanel === "family-home" && this._hass) try {
			let e = await this._hass.callWS({ type: "family_home/get" });
			if (this.homeHouse = e.house || void 0, this.babycam = e.babycam || {}, !this.stopHome && this.isConnected) {
				let e = await this._hass.connection.subscribeMessage(() => void this.loadHome(), { type: "family_home/subscribe" });
				this.isConnected ? this.stopHome = e : e();
			}
		} catch {
			this.homeHouse = void 0;
		}
	}
	bar() {
		let e = this._hass;
		if (!e) return O;
		let t = e.states || {}, n = (e, t) => this.s(e, t), r = (this.homeHouse?.floors || []).flatMap((e) => e.rooms).filter((e) => !e.outdoor && e.sensor).map((e) => e.sensor);
		return E`<family-organizer-bar class="top-bar" ?babycam=${!!kn(this.babycam)} ?dark=${ji(this.look.palette, this.look.theme, this._hass?.themes?.darkMode).look === "dark"} @babycam=${this.openBabycam} .hass=${e} .language=${this.locale} ?twelve=${this.settingsData.time_format === "12"} news-title="Family Home" .news=${$t(this.homeHouse, t, e, n, this.housePath || "/family-home")} .chips=${nn(t, e, n, r)}></family-organizer-bar>`;
	}
	async findSweetHome() {
		let e = await gi(this._hass);
		this.sweetHome = e, vi(e);
	}
	updated() {
		this.page === "settings" && !this.loading && !this.askedDevices && this.adminAccount("manage_settings") && (this.askedDevices = !0, this.loadNotifyDevices());
		let e = this.renderRoot.querySelector("dialog.photo-frame");
		e && !e.open && e.showModal();
		let t = this.renderRoot.querySelector(".time-scroll");
		t && !t.dataset.scrolled && (t.dataset.scrolled = "1", t.scrollTop = 420);
	}
	disconnectedCallback() {
		this.lockPin();
		for (let e of [
			"pointerdown",
			"keydown",
			"wheel",
			"touchmove"
		]) window.removeEventListener(e, this.noteActivity);
		window.clearInterval(this.idleTimer), this.stopFrame(), this.unsubscribe?.(), this.unsubscribe = void 0, this.stopHome?.(), this.stopHome = void 0, window.removeEventListener("hashchange", this.readRoute), this.stopBabycam?.(), this.stopLook?.(), this.kiosk.disconnect(), this.bookMedia.removeEventListener("change", this.syncBookLayout), super.disconnectedCallback();
	}
	navigate(e, t = "") {
		this.page = e, this.showRecipeRoute(t), this.lockPin(), location.hash = `fo/${e}${t ? `/${encodeURIComponent(t)}` : ""}`;
	}
	checkIdle() {
		if (this.look.menu === "top" && !this.editor && this.requestUpdate(), this.saving) return;
		let e = Date.now() - this.lastActivity, t = this.frameOn && !zn() && e >= this.frameMinutes * 6e4;
		if (!t && !(this.idleMinutes && e >= this.idleMinutes * 6e4)) return;
		let n = F(/* @__PURE__ */ new Date());
		this.editor && this.closeEditor(), this.selectedDay !== n && (this.selectedDay = n), this.page !== "today" && this.navigate("today"), t && !this.frame ? this.startFrame() : this.frame && this.requestUpdate();
	}
	get userId() {
		return String(this._hass?.user?.id || "");
	}
	get frameOn() {
		return kt(this.framePhotos, this.settingsData.photo_frame_users, this.userId);
	}
	get frameMinutes() {
		return this.settingsData.photo_frame_minutes || this.idleMinutes || 5;
	}
	setFrame(e) {
		this.framePhotos = e, this.lastActivity = Date.now(), e ? localStorage.setItem("family-organizer-idle-photos", e) : localStorage.removeItem("family-organizer-idle-photos");
	}
	bellChoice() {
		let e = this._hass, t = e?.states || {}, n = (e) => String(t[e]?.attributes.friendly_name || e), r = dn(t, e), i = sn(), a = pn(r[0], t, e), o = this.s("When somebody rings", "Als er wordt aangebeld"), s = (e) => {
			cn(e), this.requestUpdate();
		}, c = Object.keys(t).filter((e) => e.startsWith("camera.")).sort((e, t) => n(e).localeCompare(n(t)));
		return E`<hr><span class="eyebrow">${this.s("AT THE DOOR", "AAN DE DEUR")}</span><h3>${this.titleIcon("mdi:doorbell-video", "var(--blue)")}${o}</h3><p class="muted">${this.s("The camera of the doorbell fills the screen, on every page of Family Organizer and Family Home. Only for this device.", "De camera van de deurbel komt groot in beeld, op elke pagina van Family Organizer en Family Home. Alleen voor dit apparaat.")}</p>
      <div class="theme-options layout-options" role="group" aria-label=${o}>${[!0, !1].map((e) => E`<button class=${i.on === e ? "active" : ""} aria-pressed=${i.on === e} @click=${() => s({ on: e })}><ha-icon icon=${e ? "mdi:doorbell-video" : "mdi:bell-off-outline"} aria-hidden="true"></ha-icon>${e ? this.s("Show the camera", "Camera tonen") : this.s("Nothing", "Niets doen")}</button>`)}</div>
      ${i.on ? E`<label class="idle-choice">${this.s("Camera", "Camera")}<select @change=${(e) => s({ camera: e.target.value })}><option value="" ?selected=${!i.camera}>${this.s("Automatic", "Automatisch")}${a ? ` (${n(a)})` : ""}</option>${c.map((e) => E`<option value=${e} ?selected=${i.camera === e}>${n(e)}</option>`)}</select></label>
        <label class="idle-choice">${this.s("Closes after", "Sluit na")}<select @change=${(e) => s({ seconds: Number(e.target.value) })}>${on.map((e) => E`<option value=${e} ?selected=${i.seconds === e}>${e < 60 ? `${e} s` : `${e / 60} min`}</option>`)}</select></label>` : O}
      ${r.length ? O : E`<p class="muted">${this.s("No doorbell was found in Home Assistant.", "Er is geen deurbel gevonden in Home Assistant.")}</p>`}
      <div class="toolbar-actions"><button @click=${ln}>${this.s("Show now", "Nu bekijken")}</button></div>`;
	}
	frameChoice(e) {
		let t = this.can("manage_settings"), n = e.photo_frame_users || [], r = n.includes(this.userId), i = this.s("Photo frame", "Fotolijst");
		t && this.can("manage_people") && !this.askedUsers && (this.askedUsers = !0, this.loadHaUsers());
		let a = (e) => void this.action(() => this._hass.callWS({
			type: "family_organizer/settings",
			settings: e
		}), this.s("Saved", "Opgeslagen")), o = [
			[
				"",
				"mdi:account",
				r ? this.s("As the user (on)", "Als de gebruiker (aan)") : this.s("As the user (off)", "Als de gebruiker (uit)")
			],
			[
				"true",
				"mdi:image-frame",
				this.s("On", "Aan")
			],
			[
				"false",
				"mdi:image-off-outline",
				this.s("Off", "Uit")
			]
		];
		return E`<hr><span class="eyebrow">${this.s("WHEN NOBODY IS THERE", "ALS ER NIEMAND IS")}</span><h3>${this.titleIcon("mdi:image-frame", "var(--amber)")}${i}</h3><p class="muted">${this.s("Shows photos with the time and the next events when nobody touches the screen.", "Toont foto’s met de tijd en de volgende afspraken als niemand het scherm aanraakt.")}</p>
      ${t && this.haUsers.length ? E`<h4 class="layout-title">${this.s("Users with the photo frame", "Gebruikers met de fotolijst")}</h4><div class="frame-users" role="group" aria-label=${this.s("Users with the photo frame", "Gebruikers met de fotolijst")}>${this.haUsers.map((e) => E`<label class="check"><input type="checkbox" .checked=${n.includes(e.id)} ?disabled=${this.saving} @change=${(t) => a({ photo_frame_users: this.haUsers.map((e) => e.id).filter((r) => r === e.id ? t.target.checked : n.includes(r)) })}>${e.name || e.id}${e.id === this.userId ? E` <small class="muted">${this.s("signed in here", "hier ingelogd")}</small>` : O}</label>`)}</div>` : O}
      <h4 class="layout-title">${this.s("On this device", "Op dit apparaat")}</h4><div class="theme-options layout-options" role="group" aria-label=${this.s("Photo frame on this device", "Fotolijst op dit apparaat")}>${o.map(([e, t, n]) => E`<button class=${this.framePhotos === e ? "active" : ""} aria-pressed=${this.framePhotos === e} @click=${() => this.setFrame(e)}><ha-icon icon=${t} aria-hidden="true"></ha-icon>${n}</button>`)}</div>
      ${t ? E`<label class="idle-choice">${this.s("Starts after", "Begint na")}<select ?disabled=${this.saving} @change=${(e) => a({ photo_frame_minutes: Number(e.target.value) })}>${[.../* @__PURE__ */ new Set([
			1,
			2,
			5,
			10,
			15,
			30,
			60,
			this.frameMinutes
		])].sort((e, t) => e - t).map((e) => E`<option value=${e} ?selected=${e === this.frameMinutes}>${e} min</option>`)}</select></label>` : O}
      <div class="toolbar-actions">${this.addButton(e.photo_folder ? `${this.s("Photo folder", "Fotomap")}: ${e.photo_folder_name}` : this.s("Choose photo folder", "Fotomap kiezen"), "photo-frame", t)}<button @click=${() => void this.startFrame()}>${this.s("Show now", "Nu bekijken")}</button></div>`;
	}
	async listPhotos(e, t = !0) {
		let n = (await this._hass.callWS({
			type: "media_source/browse_media",
			media_content_id: e
		})).children || [], r = n.filter((e) => this.isPhoto(e)).map((e) => e.media_content_id);
		if (t) for (let e of n.filter((e) => e.can_expand).slice(0, 25)) r.push(...await this.listPhotos(e.media_content_id, !1).catch(() => []));
		return r;
	}
	isPhoto(e) {
		return e.media_class === "image" || String(e.media_content_type || "").startsWith("image/");
	}
	async startFrame() {
		if (!zn()) {
			this.frame = {
				photos: [],
				index: -1,
				url: ""
			};
			try {
				let e = this.settingsData.photo_folder ? await this.listPhotos(this.settingsData.photo_folder) : [];
				for (let t = e.length - 1; t > 0; t--) {
					let n = Math.floor(Math.random() * (t + 1));
					[e[t], e[n]] = [e[n], e[t]];
				}
				if (!this.frame) return;
				this.frame = {
					photos: e,
					index: -1,
					url: ""
				}, await this.nextPhoto();
			} catch {}
			window.clearInterval(this.frameTimer), this.frame && (this.frameTimer = window.setInterval(() => void this.nextPhoto(), 3e4));
		}
	}
	async nextPhoto() {
		let e = this.frame;
		if (!e?.photos.length) return;
		let t = (e.index + 1) % e.photos.length;
		this.frame = {
			...e,
			index: t
		};
		try {
			let n = await this._hass.callWS({
				type: "media_source/resolve_media",
				media_content_id: e.photos[t]
			});
			this.frame?.index === t && (this.frame = {
				...this.frame,
				url: n.url
			});
		} catch {}
	}
	stopFrame() {
		window.clearInterval(this.frameTimer), this.frame = void 0, this.lastActivity = Date.now();
	}
	photoFrame() {
		let e = /* @__PURE__ */ new Date(), t = F(e), n = Et((this.data.calendar?.items || []).filter((e) => e.shared !== !1), t, L(t, 1)).filter((t) => new Date(t.occurrence_end) > e).slice(0, 4);
		return E`<dialog class="photo-frame" aria-label=${this.s("Photo frame", "Fotolijst")} @click=${() => this.stopFrame()} @cancel=${() => this.stopFrame()} @keydown=${() => this.stopFrame()}>
      ${this.frame.url ? E`<img class="frame-back" src=${this.frame.url} alt=""><img class="frame-photo" src=${this.frame.url} alt="" @error=${() => {
			this.frame &&= {
				...this.frame,
				url: ""
			};
		}}>` : O}
      <div class="frame-info"><div><strong class="frame-clock">${this.time(e.toISOString())}</strong><span>${this.date(t)}</span></div>
        ${n.length ? E`<ul>${n.map((e) => {
			let n = F(new Date(e.occurrence_start));
			return E`<li><span class="event-dot" style=${`background:${this.eventColor(e)}`}></span>${n > t ? `${this.x("Tomorrow")} ` : ""}${e.all_day ? "" : `${this.time(e.occurrence_start)} `}${e.title}</li>`;
		})}</ul>` : O}</div>
    </dialog>`;
	}
	async browse(e) {
		if (e) {
			let t = this.folderPath.indexOf(e);
			this.folderPath = t < 0 ? [...this.folderPath, e] : this.folderPath.slice(0, t + 1);
		} else this.folderPath = [];
		this.folder = void 0;
		try {
			this.folder = await this._hass.callWS({
				type: "media_source/browse_media",
				...e ? { media_content_id: e.media_content_id } : {}
			});
		} catch (e) {
			this.folder = { children: [] }, this.error = this.message(e);
		}
	}
	folderFields() {
		let e = this.folder?.children || [], t = this.folderPath.at(-1), n = e.filter((e) => this.isPhoto(e)).length;
		return E`<p class="muted full">${this.s("Choose a folder from the Home Assistant media page. You can upload photos there too.", "Kies een map van de Media-pagina van Home Assistant. Daar kun je ook foto’s uploaden.")}</p>
      <div class="full folder-path"><button type="button" @click=${() => void this.browse()}>${this.s("Media", "Media")}</button>${this.folderPath.map((e) => E` › <button type="button" @click=${() => void this.browse(e)}>${e.title}</button>`)}</div>
      <div class="full folder-list">${this.folder ? e.filter((e) => e.can_expand).map((e) => E`<button type="button" @click=${() => void this.browse(e)}>📁 ${e.title}</button>`) : E`<p class="muted" role="status">…</p>`}</div>
      <p class="full" role="status">${this.folder && t ? this.s(`${n} photos in “${t.title}”. Folders in it are used too. Save to choose this folder.`, `${n} foto’s in “${t.title}”. Mappen daarin doen ook mee. Kies Opslaan om deze map te gebruiken.`) : this.settingsData.photo_folder ? this.s(`Now: ${this.settingsData.photo_folder_name}`, `Nu: ${this.settingsData.photo_folder_name}`) : O}</p>`;
	}
	async shrink(e) {
		let t = await createImageBitmap(e, { imageOrientation: "from-image" }), n = Math.min(1, 1800 / Math.max(t.width, t.height)), r = document.createElement("canvas");
		r.width = Math.round(t.width * n), r.height = Math.round(t.height * n);
		let i = r.getContext("2d");
		return i.fillStyle = "#fff", i.fillRect(0, 0, r.width, r.height), i.drawImage(t, 0, 0, r.width, r.height), t.close(), r.toDataURL("image/jpeg", .85).split(",")[1];
	}
	async scan(e) {
		let t = e.target.files?.[0], n = this.editor;
		if (t && !this.scanning) {
			this.scanning = !0, this.scanned = void 0, this.error = "";
			try {
				let e;
				try {
					e = await this.shrink(t);
				} catch {
					throw Error("This photo cannot be used");
				}
				let r = await this._hass.callWS({
					type: "family_organizer/scan_photo",
					image: e
				});
				this.editor === n && (this.scanned = r);
			} catch (e) {
				this.editor === n && (this.error = this.message(e));
			} finally {
				this.scanning = !1;
			}
		}
	}
	scanFields() {
		let e = this.scanned;
		return E`<label class="full">${this.s("Take a photo or choose one, for example of a letter from school", "Maak een foto of kies er een, bijvoorbeeld van een brief van school")}<input name="photo" type="file" accept="image/*" ?disabled=${this.scanning} @change=${(e) => void this.scan(e)}></label>
      ${this.scanning ? E`<p class="full" role="status"><strong>${this.s("Reading the photo… With a local AI this can take a few minutes.", "Foto lezen… Met een lokale AI kan dit een paar minuten duren.")}</strong></p>` : O}
      ${e && !e.length ? E`<p class="full" role="status">${this.s("No dates found in this photo. Try a sharper photo from closer by.", "Geen datums gevonden op deze foto. Probeer een scherpere foto van dichterbij.")}</p>` : O}
      ${e?.length ? E`<p class="full" role="status">${this.s("Check the dates and times. Only what you tick is added.", "Controleer de datums en tijden. Alleen wat je aanvinkt, wordt toegevoegd.")}</p>${e.map((e, t) => E`<fieldset class="full notify-box"><legend>${this.s("Event", "Afspraak")} ${t + 1}</legend>
        <label class="check full"><input name=${`use_${t}`} type="checkbox" ?checked=${!e.past}>${this.s("Add", "Toevoegen")}${e.past ? E`<span class="muted">${this.s("This date is in the past", "Deze datum is al voorbij")}</span>` : O}</label>
        ${this.field("Event title", `title_${t}`, e.title, "text", !0)}${this.field("Location", `location_${t}`, e.location)}
        ${this.field(this.s("Date", "Datum"), `date_${t}`, e.date, "date", !0)}${this.field(this.s("Until", "Tot en met"), `end_date_${t}`, e.end_date, "date", !0)}
        ${this.field(this.s("Start (empty: all day)", "Begin (leeg: hele dag)"), `start_${t}`, e.start, "time")}${this.field(this.s("End (empty: one hour)", "Einde (leeg: een uur)"), `end_${t}`, e.end, "time")}
        <div class="full">${this.field("Notes", `notes_${t}`, e.notes)}</div></fieldset>`)}
      ${this.personChecks("person_ids", this.can("manage_calendar_all") ? [] : [this.me?.id], !this.can("manage_calendar_all"))}
      ${this.select(this.s("Notification", "Melding"), "scan_notify", "", [
			["", this.s("No notification", "Geen melding")],
			["60", this.s("1 hour before", "1 uur ervoor")],
			["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]
		])}` : O}`;
	}
	scannedEvents(e, t) {
		let n = [], r = e("scan_notify");
		for (let i of (this.scanned || []).keys()) {
			if (!e(`use_${i}`)) continue;
			let a = e(`date_${i}`), o = e(`end_date_${i}`) || a, s = e(`start_${i}`), c = e(`title_${i}`), l = e(`end_${i}`), u = o;
			if (s && !l) {
				let e = /* @__PURE__ */ new Date(`${o}T${s}:00`);
				e.setHours(e.getHours() + 1), l = e.toTimeString().slice(0, 5), u = F(e);
			}
			let d = {
				title: c,
				location: e(`location_${i}`),
				description: e(`notes_${i}`),
				all_day: !s,
				start: s ? `${a}T${s}:00` : a,
				end: s ? `${u}T${l}:00` : L(o, 1),
				person_ids: t,
				shared: !0,
				notify_to: "people",
				...r === "evening" ? {
					reminder_minutes: 1440,
					reminder_time: "20:00"
				} : r ? s ? { reminder_minutes: 60 } : {
					reminder_minutes: 0,
					reminder_time: "08:00"
				} : { reminder_minutes: -1 }
			};
			if (new Date(d.end) <= new Date(d.start)) return `${c}: ${this.tm("The event must end after it starts.")}`;
			n.push(d);
		}
		return n.length ? n : this.s("Choose a photo and tick at least one event.", "Kies een foto en vink minimaal één afspraak aan.");
	}
	setIdleMinutes(e) {
		this.idleMinutes = e, this.lastActivity = Date.now(), localStorage.setItem("family-organizer-idle-minutes", String(e));
	}
	get pinUnlocked() {
		return this.settingsUnlocked || this.choresManageUnlocked || this.treasuryManageUnlocked;
	}
	adminAccount(e) {
		return at(this._hass?.user, this.people, e);
	}
	get settingsOpen() {
		return this.settingsUnlocked || this.adminAccount("manage_settings");
	}
	get choresManageAllowed() {
		return this.choresManageUnlocked || this.adminAccount("manage_chores");
	}
	get treasuryManageAllowed() {
		return this.treasuryManageUnlocked || this.adminAccount("manage_chores");
	}
	lockPin() {
		let e = this.pinUnlocked;
		this.settingsUnlocked = this.choresManageUnlocked = this.treasuryManageUnlocked = !1, this.pinCapabilites = void 0, e && this._hass && this._hass.callWS({ type: "family_organizer/lock_pin" }).catch(() => {}).then(() => this.load());
	}
	showRecipeRoute(e) {
		this.recipeBook = this.page === "recipes" && e === "book", this.recipeId = this.recipeBook ? "" : e, this.recipeId || (this.recipeFromBook = !1), this.bookTurn = "";
	}
	get settingsData() {
		return this.data.settings || {};
	}
	get languageCode() {
		return this.settingsData.language === "nl" ? "nl" : "en";
	}
	t(e) {
		return ra[this.languageCode][e] || ra.en[e] || e;
	}
	s(e, t) {
		return this.languageCode === "nl" ? t : e;
	}
	x(e) {
		return this.languageCode === "nl" ? aa[e] ?? e : e;
	}
	tm(e) {
		if (!e) return e;
		let t = ia[this.languageCode] || {};
		if (t[e]) return t[e];
		for (let [n, r] of Object.entries(t)) if (e.includes(n)) return e.replace(n, r);
		return e;
	}
	pageName(e, t) {
		return oa[e]?.[this.languageCode]?.[0] || t;
	}
	pageSubtitle(e, t) {
		return oa[e]?.[this.languageCode]?.[1] || t;
	}
	get people() {
		return this.data.people?.items || [];
	}
	get locale() {
		return et(this.settingsData.language || this._hass?.locale?.language);
	}
	get firstDay() {
		return tt(this.settingsData.week_start, this.locale);
	}
	get me() {
		if (this.pinPersonId) return this.people.find((e) => e.id === this.pinPersonId) || this.people.find((e) => e.id === this.settingsData.current_user?.person_id);
		if (this.settingsData.current_user) return this.people.find((e) => e.id === this.settingsData.current_user.person_id);
		let e = this._hass?.user?.id;
		return e ? this.people.find((t) => (t.user_id || t.ha_user_id) === e) : void 0;
	}
	can(e) {
		let t = this.pinCapabilites?.[e];
		if (typeof t == "boolean") return t;
		let n = this.me;
		if (n?.role === "parent" || n?.role === "parent_admin" || this._hass?.user?.is_admin) return !0;
		let r = this.settingsData.current_user?.capabilities?.[e];
		return typeof r == "boolean" ? r : n ? n.permissions?.[e] ?? it(n.role, e) : !1;
	}
	get menuPages() {
		return $i.filter((e) => !["finance", "analysis"].includes(e.id) || this.seesFinances);
	}
	get seesFinances() {
		return this.pinCapabilites?.view_finances ?? this.settingsData.current_user?.capabilities?.view_finances === !0;
	}
	canEvent(e) {
		return this.can("manage_calendar_all") || this.can("manage_calendar_own") && (!e || (e.person_ids || []).includes(this.me?.id) || [this.me?.id, this._hass?.user?.id].includes(e.creator_id));
	}
	person(e) {
		return this.people.find((t) => t.id === e);
	}
	avatar(e) {
		let t = this.person(e), n = t?.profile_picture || t?.avatar_url;
		return n ? E`<img class="avatar" src=${n} alt=${t.name} style=${`--person-color:${this.color(t?.color)}`} loading="lazy" referrerpolicy="no-referrer">` : E`<span class="avatar fallback" style=${`--person-color:${this.color(t?.color)}`} aria-label=${t?.name || this.t("unassigned")}>${t?.initials || t?.name?.split(/\s+/).map((e) => e[0]).join("").slice(0, 2).toUpperCase() || "?"}</span>`;
	}
	color(e) {
		return /^#[0-9a-f]{3,8}$/i.test(e || "") ? e : "#64748b";
	}
	date(e, t = {
		weekday: "long",
		month: "long",
		day: "numeric"
	}) {
		return I(e).toLocaleDateString(this.locale, t);
	}
	time(e) {
		return new Date(e).toLocaleTimeString(this.locale, {
			hour: "numeric",
			minute: "2-digit",
			hour12: this.settingsData.time_format === "12"
		});
	}
	peopleOptions(e) {
		return this.people.map((t) => E`<option value=${t.id} ?selected=${t.id === e}>${t.name}</option>`);
	}
	groceryDefaultLabel(e) {
		return {
			weekly: this.s("Weekly groceries", "Wekelijkse boodschappen"),
			daily: this.s("Daily groceries", "Dagelijkse boodschappen"),
			random: this.s("Random list", "Willekeurige lijst")
		}[e || ""] || (this.data.groceries?.lists || []).find((t) => t.id === e)?.name || this.s("First list", "Eerste lijst");
	}
	async load() {
		if (!this._hass) return;
		let e = ++this.loadSequence;
		try {
			let t = await Promise.all(Zi.map((e) => this._hass.callWS({
				type: "family_organizer/list",
				resource: e
			})));
			if (e !== this.loadSequence) return;
			this.data = Object.fromEntries(Zi.map((e, n) => [e, t[n]]));
			let n = this.settingsData;
			this.listId = ct(this.data.groceries.lists || [], this.listId, n.default_grocery_list_id, !this.initialized), this.initialized ||= (this.calendarView = this.normalizedCalendarView(n.default_calendar_view || "list", n), this.scorePeriod = n.competition_default || "week", this.syncLook(), !0), this.error = "", this.loadOffers(e), this.loadRestock(e), !this.pinPersonId && !this.pinUnlocked && (this.pinPersonId = this.settingsData.current_user?.person_id || "");
			let r = this.pinPersonId || this.me?.id || this.people[0]?.id || "";
			this.people.some((e) => e.id === this.todayPersonId) || (this.todayPersonId = r);
			let i = this.people.filter((e) => ["parent", "parent_admin"].includes(e.role));
			if (i.some((e) => e.id === this.settingsPinPersonId) || (this.settingsPinPersonId = i[0]?.id || ""), i.some((e) => e.id === this.choresPinPersonId) || (this.choresPinPersonId = i[0]?.id || ""), !this.unsubscribe && !this.subscribing && this.isConnected) {
				this.subscribing = !0;
				try {
					let e = await this._hass.connection.subscribeMessage(() => void this.load(), { type: "family_organizer/subscribe" });
					this.isConnected ? this.unsubscribe = e : e();
				} finally {
					this.subscribing = !1;
				}
			}
		} catch (t) {
			e === this.loadSequence && (this.error = this.message(t));
		} finally {
			e === this.loadSequence && (this.loading = !1);
		}
	}
	async loadRestock(e) {
		if (!this.settingsData.restock_enabled) {
			this.restock = {};
			return;
		}
		try {
			let t = await this._hass.callWS({ type: "family_organizer/restock" });
			e === this.loadSequence && (this.restock = t);
		} catch {
			e === this.loadSequence && (this.restock = {});
		}
	}
	restockChoice(e, t, n) {
		return () => void this.action(() => this._hass.callWS({
			type: "family_organizer/restock_choice",
			key: e.key,
			action: t
		}), n);
	}
	restockCard(e) {
		let t = this.restock.items || [];
		if (!t.length) return O;
		let n = F(/* @__PURE__ */ new Date()), r = (e) => e >= 60 ? this.s(`every ${Math.round(e / 30.4)} months`, `elke ${Math.round(e / 30.4)} maanden`) : e >= 14 ? this.s(`every ${Math.round(e / 7)} weeks`, `elke ${Math.round(e / 7)} weken`) : this.s(`every ${e} days`, `elke ${e} dagen`), i = (e) => (this.data.groceries.lists || []).find((t) => t.id === e)?.name || "";
		return E`<article class="surface restock" aria-label=${this.s("Running out", "Raakt bijna op")}><h3>${this.titleIcon("mdi:basket-clock-outline", "var(--amber)")}${this.s("Running out?", "Raakt dit bijna op?")}</h3>
      <ul>${t.slice(0, 6).map((t) => E`<li><div><strong>${t.name}</strong><small class="muted">${this.s(`You buy this ${r(t.interval)}, last on ${this.date(t.last)}.`, `Jullie kopen dit ${r(t.interval)}, laatst op ${this.date(t.last)}.`)}${t.due < n ? ` ${this.s("It may already be gone.", "Misschien is het al op.")}` : ""}</small></div>
        ${e ? E`<div class="restock-acts"><button class="primary" title=${i(t.list_id)} ?disabled=${this.saving} @click=${this.restockChoice(t, "add", this.s("On the list", "Op het lijstje gezet"))}>${this.s("Put on the list", "Zet op de lijst")}</button><button ?disabled=${this.saving} @click=${this.restockChoice(t, "enough", this.s("I will ask again later", "Ik vraag het later nog eens"))}>${this.s("Still enough", "Nog genoeg")}</button><button class="text-button" ?disabled=${this.saving} @click=${this.restockChoice(t, "never", this.s("I will not ask about this again", "Ik vraag hier niet meer naar"))}>${this.s("Never ask", "Niet meer vragen")}</button></div>` : O}</li>`)}</ul></article>`;
	}
	restockSetting(e) {
		let t = !!e.restock_enabled, n = this.can("manage_settings"), r = this.restock.never || [], i = this.restock.known || 0, a = (e) => void this.action(() => this._hass.callWS({
			type: "family_organizer/settings",
			settings: { restock_enabled: e }
		}), this.s("Saved", "Opgeslagen"));
		return E`<article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:basket-clock-outline", "var(--amber)")}${this.s("Running out", "Raakt bijna op")}</h3><p class="muted">${this.s("Remembers when you check off groceries, and asks about a week ahead whether something is running out. Things you buy every week are left out.", "Onthoudt wanneer jullie boodschappen afvinken, en vraagt ongeveer een week van tevoren of iets bijna op is. Wat jullie elke week kopen blijft weg.")}</p>
      <div class="theme-options layout-options" role="group" aria-label=${this.s("Running out", "Raakt bijna op")}>${[!1, !0].map((e) => E`<button class=${t === e ? "active" : ""} aria-pressed=${t === e} ?disabled=${!n || this.saving} @click=${() => a(e)}>${e ? this.s("On", "Aan") : this.s("Off", "Uit")}</button>`)}</div>
      ${t ? E`<p class="muted">${i ? this.s(`Knows the rhythm of ${i} ${i === 1 ? "product" : "products"}.`, `Kent het ritme van ${i} ${i === 1 ? "product" : "producten"}.`) : this.s("It is still learning: something has to be bought two or three times first.", "Het leert nog: iets moet eerst twee of drie keer gekocht zijn.")}</p>` : O}
      ${t && r.length ? E`<h4 class="layout-title">${this.s("Never ask about", "Niet meer vragen over")}</h4><ul class="restock-never">${r.map((e) => E`<li><span>${e.name}</span><button ?disabled=${!this.can("manage_groceries") || this.saving} @click=${this.restockChoice(e, "again", this.s("I will ask about it again", "Ik vraag er weer naar"))}>${this.s("Ask again", "Weer vragen")}</button></li>`)}</ul>` : O}</article>`;
	}
	async loadOffers(e) {
		if (!(this.data.groceries.lists || []).some((e) => e.offers)) {
			this.offers = {};
			return;
		}
		try {
			let t = await this._hass.callWS({ type: "family_organizer/offers" });
			e === this.loadSequence && (this.offers = t);
		} catch {
			e === this.loadSequence && (this.offers = { failed: !0 });
		}
	}
	message(e) {
		return this.tm(e?.message || String(e) || this.t("unknown_error"));
	}
	async verifySettingsPin(e) {
		if (e.preventDefault(), !this._hass || !this.settingsPinPersonId) return;
		let t = e.currentTarget, n = String(new FormData(t).get("pin") || "").trim();
		if (!/^\d{4,8}$/.test(n)) {
			this.error = this.tm("Enter a 4 to 8 digit PIN.");
			return;
		}
		this.error = "", this.saving = !0;
		try {
			let e = this.people.find((e) => e.id === this.settingsPinPersonId);
			if (!e || !["parent", "parent_admin"].includes(e.role)) {
				this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
				return;
			}
			let t = await this._hass.callWS({
				type: "family_organizer/verify_pin",
				person_id: this.settingsPinPersonId,
				pin: n
			});
			if (this.pinCapabilites = t.capabilities || {}, this.settingsUnlocked = !0, !this.isConnected || this.page !== "settings") {
				this.lockPin();
				return;
			}
			localStorage.setItem("family-organizer-settings-person-id", this.settingsPinPersonId), this.notice = `${this.x("Welcome")} ${t.name || ""}`.trim(), this.loadNotifyDevices();
		} catch (e) {
			this.error = this.message(e);
		} finally {
			this.saving = !1;
		}
	}
	switchSettingsPinPerson(e) {
		this.settingsPinPersonId = e, localStorage.setItem("family-organizer-settings-person-id", e || "");
	}
	switchChoresPinPerson(e) {
		this.choresPinPersonId = e, localStorage.setItem("family-organizer-chores-person-id", e || "");
	}
	selectTodayPerson(e) {
		this.todayPersonId = e, localStorage.setItem("family-organizer-today-person-id", e || "");
	}
	previousPersonId(e) {
		if (!this.people.length) return "";
		let t = Math.max(0, this.people.findIndex((t) => t.id === e));
		return this.people[(t - 1 + this.people.length) % this.people.length]?.id || "";
	}
	nextPersonId(e) {
		if (!this.people.length) return "";
		let t = Math.max(0, this.people.findIndex((t) => t.id === e));
		return this.people[(t + 1) % this.people.length]?.id || "";
	}
	async action(e, t = "Saved", n = !1) {
		if (this.saving) return !1;
		this.saving = !0, this.error = "", this.notice = "";
		try {
			return await e(), await this.load(), this.notice = this.x(t), n && this.closeEditor(!0), !0;
		} catch (e) {
			return this.error = this.message(e), !1;
		} finally {
			this.saving = !1;
		}
	}
	mutate(e, t, n = "items") {
		let r = e === "calendar" && n === "items" ? ot(t) : t;
		return this._hass.callWS({
			type: `family_organizer/${t.id ? "update" : "create"}`,
			resource: e,
			collection: n,
			...t.id ? { item_id: t.id } : {},
			item: r
		});
	}
	confirmDelete(e, t, n = "items") {
		this.openEditor("delete", t, e, n);
	}
	openEditor(e, t = {}, n, r) {
		this.saving || (this.editor || (this.returnFocus = this.renderRoot.activeElement), this.error = "", this.editor = {
			kind: e,
			item: { ...t },
			resource: n,
			collection: r
		}, e === "recipe" && (this.ingredientDraft = (t.ingredients || []).map((e) => ({
			...Qn(e, this.settingsData.recipe_unit_system || "metric"),
			_originalIngredient: e
		}))), this.mealTitleQuery = "", this.travelResult = "", this.scanned = void 0, e === "photo-frame" && this.browse(), e === "ai" && this.loadList("ai_entities").then((e) => this.aiEntities = e), e === "offers" && (this.offerStores = void 0, this._hass.callWS({ type: "family_organizer/offer_stores" }).then((e) => this.offerStores = e, (e) => {
			this.offerStores = {
				stores: [],
				failed: !0
			}, this.error = this.message(e);
		})), e === "person" && this.loadHaUsers(), e === "ha-calendars" && this.loadList("ha_calendars").then((e) => this.haCalendars = e), e === "chore" && this.loadList("tags").then((e) => this.tags = e), e === "notifications" && (this.notice = "", this.loadNotifyDevices()), this.updateComplete.then(() => {
			let e = this.renderRoot.querySelector("dialog");
			e.open || e.showModal(), (e.querySelector("[autofocus]") || e.querySelector("input,select,button"))?.focus();
		}));
	}
	closeEditor(e = !1) {
		(!this.saving || e) && (this.renderRoot.querySelector("dialog")?.close(), this.editor = void 0, this.mealTitleQuery = "", this.updateComplete.then(() => this.returnFocus?.isConnected ? this.returnFocus.focus() : this.renderRoot.querySelector(".quick-add")?.focus()));
	}
	async loadList(e) {
		try {
			return await this._hass.callWS({ type: `family_organizer/${e}` });
		} catch (e) {
			return this.error = this.message(e), [];
		}
	}
	async loadHaUsers() {
		try {
			this.haUsers = await this._hass.callWS({ type: "family_organizer/ha_users" });
		} catch {
			this.haUsers = [];
		}
	}
	applyHaUser(e) {
		if (!this.editor) return;
		let t = this.haUsers.find((t) => t.id === e), n = {
			...this.editor.item,
			user_id: e || null,
			sync_picture: !!t
		};
		t && (n.name ||= t.name, t.picture && (n.profile_picture = t.picture)), this.editor = {
			...this.editor,
			item: n
		};
	}
	async pickChoreImage(e) {
		if (!this.editor) return;
		let t = e.target, n = t.files?.[0];
		if (n) {
			if (!n.type.startsWith("image/")) {
				this.error = this.s("Please choose an image file.", "Kies een afbeeldingsbestand."), t.value = "";
				return;
			}
			try {
				let e = await new Promise((e, t) => {
					let r = new FileReader();
					r.onload = () => e(String(r.result || "")), r.onerror = () => t(/* @__PURE__ */ Error("read_failed")), r.readAsDataURL(n);
				});
				this.editor = {
					...this.editor,
					item: {
						...this.editor.item,
						chore_image: e
					}
				}, this.notice = this.s("Image selected", "Afbeelding geselecteerd"), this.error = "";
			} catch {
				this.error = this.s("Could not read image file.", "Kon het afbeeldingsbestand niet lezen.");
			}
		}
	}
	clearChoreImage() {
		this.editor &&= {
			...this.editor,
			item: {
				...this.editor.item,
				chore_image: null
			}
		};
	}
	remoteImage(e) {
		return /^https?:\/\//i.test(String(e || ""));
	}
	recipeImageFields(e) {
		let t = this.remoteImage(e.image), n = !!e.image && !t;
		return E`${this.field(n ? this.s("Replace image (URL)", "Afbeelding vervangen (URL)") : "Image URL", "image", t ? e.image : "", "url", !1, { placeholder: "https://…" })}
      ${e.image ? E`<div class="chore-image-preview recipe-image-preview full"><img src=${e.image} alt="" loading="lazy" referrerpolicy="no-referrer">${String(e.image).startsWith("/api/family_organizer/recipe_image/") ? E`<span class="muted">${this.s("Stored locally in Home Assistant", "Lokaal opgeslagen in Home Assistant")}</span>` : O}<button type="button" class="subtle" @click=${() => {
			this.editor &&= {
				...this.editor,
				item: {
					...this.editor.item,
					image: null
				}
			};
		}}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : O}
      <p class="muted full">${this.s("When you save, the image is downloaded once and stored locally in Home Assistant.", "Bij het opslaan wordt de afbeelding één keer gedownload en lokaal in Home Assistant opgeslagen.")}</p>`;
	}
	async pickRewardImage(e) {
		if (!this.editor) return;
		let t = e.target, n = t.files?.[0];
		if (n) {
			if (!n.type.startsWith("image/")) {
				this.error = this.s("Please choose an image file.", "Kies een afbeeldingsbestand."), t.value = "";
				return;
			}
			if (n.size > 15e5) {
				this.error = this.s("Image too large (max 1.5 MB).", "Afbeelding is te groot (max 1,5 MB)."), t.value = "";
				return;
			}
			try {
				let e = await new Promise((e, t) => {
					let r = new FileReader();
					r.onload = () => e(String(r.result || "")), r.onerror = () => t(/* @__PURE__ */ Error("read_failed")), r.readAsDataURL(n);
				});
				this.editor = {
					...this.editor,
					item: {
						...this.editor.item,
						image: e
					}
				}, this.notice = this.s("Image selected", "Afbeelding geselecteerd"), this.error = "";
			} catch {
				this.error = this.s("Could not read image file.", "Kon het afbeeldingsbestand niet lezen.");
			}
		}
	}
	clearRewardImage() {
		this.editor &&= {
			...this.editor,
			item: {
				...this.editor.item,
				image: null
			}
		};
	}
	async pickCompletionSound(e) {
		if (!this.editor) return;
		let t = e.target, n = t.files?.[0];
		if (n) {
			if (!(n.type === "audio/mpeg" || n.name.toLowerCase().endsWith(".mp3"))) {
				this.error = this.s("Please choose an MP3 file.", "Kies een MP3-bestand."), t.value = "";
				return;
			}
			if (n.size > 15e5) {
				this.error = this.s("Audio clip too large (max 1.5 MB).", "Audioclip is te groot (max 1,5 MB)."), t.value = "";
				return;
			}
			try {
				let e = await new Promise((e, t) => {
					let r = new FileReader();
					r.onload = () => e(String(r.result || "")), r.onerror = () => t(/* @__PURE__ */ Error("read_failed")), r.readAsDataURL(n);
				});
				if (!e.startsWith("data:audio/mpeg;base64,")) throw Error("invalid_audio");
				this.editor = {
					...this.editor,
					item: {
						...this.editor.item,
						chore_completion_sound_data: e
					}
				}, this.notice = this.s("Sound selected", "Geluid geselecteerd"), this.error = "";
			} catch {
				this.error = this.s("Could not read audio file.", "Kon het audiobestand niet lezen.");
			} finally {
				t.value = "";
			}
		}
	}
	clearCompletionSound() {
		this.editor &&= {
			...this.editor,
			item: {
				...this.editor.item,
				chore_completion_sound_data: ""
			}
		};
	}
	async saveEditor(e) {
		if (e.preventDefault(), !this.editor || this.saving) return;
		let t = e.currentTarget, n = new FormData(t), r = Object.fromEntries(n), { kind: i, item: a } = this.editor, o = "", s = "items", c = { ...a }, l = (e) => Number(r[e]) || 0, u = (e) => String(r[e] || "").trim(), d = (e) => n.has(e);
		if (i === "delete") {
			let e = this.editor;
			await this.action(() => this._hass.callWS(a._request || {
				type: "family_organizer/delete",
				resource: e.resource,
				collection: e.collection || "items",
				item_id: a.id
			}), this.languageCode === "nl" ? "Verwijderd" : "Deleted", !0);
			return;
		}
		if (i === "recipe-import") {
			let e = u("url");
			this.saving = !0, this.error = "";
			try {
				let t = await this._hass.callWS({
					type: "family_organizer/import_recipe",
					url: e
				});
				this.saving = !1, this.notice = this.languageCode === "nl" ? "Recept gevonden. Controleer de details en sla op." : "Recipe found. Review the details and save.", this.openEditor("recipe", {
					title: t.title,
					image: t.image,
					servings: t.servings,
					prep_time: t.prep_time,
					cook_time: t.cook_time,
					tags: t.tags,
					steps: t.steps,
					ingredients: nr(t.ingredient_lines || [], this.settingsData.recipe_unit_system || "metric"),
					source_url: t.source_url
				});
			} catch (e) {
				this.saving = !1, this.error = this.message(e);
			}
			return;
		}
		if (i === "event") {
			o = "calendar";
			let e = {
				category: u("category") || null,
				person_ids: n.getAll("person_ids"),
				shared: d("shared"),
				notify_to: u("notify_to") || "people",
				...this.travelValues(r, a)
			}, t = (e) => d("notify") ? e ? {
				reminder_minutes: Number(r.reminder_day),
				reminder_time: u("reminder_time") || "09:00"
			} : r.reminder === "evening" ? {
				reminder_minutes: 1440,
				reminder_time: "20:00"
			} : {
				reminder_minutes: Number(r.reminder),
				reminder_time: null
			} : {
				reminder_minutes: -1,
				reminder_time: null
			}, i = this.s("Changes saved", "Wijzigingen opgeslagen");
			if (a._detailsOnly) {
				await this.action(() => this._hass.callWS({
					type: "family_organizer/ha_event",
					action: "update",
					event_id: a.id,
					scope: a._scope,
					item: {
						...e,
						...t(!!a.all_day)
					}
				}), i, !0);
				return;
			}
			let s = d("all_day"), l = u("day"), f = u("end_day");
			if (c = {
				...c,
				title: u("title"),
				start: s ? l : `${l}T${u("start")}:00`,
				end: s ? L(f, 1) : `${f}T${u("end")}:00`,
				all_day: s,
				description: u("description"),
				location: u("location"),
				recurrence: u("recurrence") || null,
				category: u("category") || null,
				person_ids: n.getAll("person_ids"),
				shared: d("shared"),
				...t(s),
				notify_to: e.notify_to,
				...this.travelValues(r, a)
			}, new Date(c.end) <= new Date(c.start)) {
				this.error = this.tm("The event must end after it starts.");
				return;
			}
			if (u("calendar")) {
				await this.action(() => this._hass.callWS({
					type: "family_organizer/ha_event",
					action: "create",
					entity_id: u("calendar"),
					item: ot(c)
				}), this.s("Added to your calendar", "Toegevoegd aan je agenda"), !0);
				return;
			}
			if (this.isHaEvent(a)) {
				await this.action(() => this._hass.callWS({
					type: "family_organizer/ha_event",
					action: "update",
					event_id: a.id,
					scope: a._scope || "one",
					item: ot(c)
				}), i, !0);
				return;
			}
			if (a._occurrence) {
				let { recurrence: e, exdates: t, ...n } = ot(c);
				await this.action(() => this._hass.callWS({
					type: "family_organizer/change_occurrence",
					event_id: a.id,
					start: a._occurrence,
					item: n
				}), i, !0);
				return;
			}
		} else if (i === "grocery") {
			o = "groceries";
			let e = (this.data.groceries.lists || []).find((e) => e.id === (a.list_id || this.listId));
			c = (a.list_type || e?.list_type || "groceries") === "todo" ? {
				...c,
				name: u("name"),
				quantity: l("quantity"),
				unit: u("unit"),
				notes: u("notes"),
				store: u("store"),
				list_id: u("list_id"),
				assignee_id: u("assignee_id") || null,
				deadline: u("deadline") || null,
				checked: !!a.checked,
				shared: d("shared")
			} : {
				...c,
				name: u("name"),
				quantity: l("quantity"),
				...u("aisle") ? { aisle: u("aisle") } : {},
				list_id: a.list_id || this.listId,
				checked: !!a.checked,
				shared: a.shared ?? !0
			};
		} else if (i === "list") o = "groceries", s = "lists", c = {
			...c,
			name: u("name"),
			list_type: u("list_type") || a.list_type || "groceries",
			store: u("store"),
			deadline: u("deadline") || null,
			shared: d("shared"),
			offers: d("offers")
		};
		else if (i === "meal") {
			o = "groceries", s = "meal_slots";
			let e = u("title"), t = (this.data.recipes.items || []).find((t) => t.title.toLowerCase() === e.trim().toLowerCase());
			if (c = {
				...c,
				day: u("day"),
				slot: u("slot"),
				recipe_id: t?.id || null,
				title: t?.title || e,
				servings: l("servings")
			}, !c.title) {
				this.error = this.tm("Choose a recipe or enter a meal name.");
				return;
			}
			let n = (this.data.groceries.meal_slots || this.data.groceries.meal_plans || []).find((e) => e.day === c.day && (e.slot || e.meal) === c.slot);
			if (n && n.id !== a.id) {
				this.error = this.tm("That meal slot is already planned. Edit it from the planner instead.");
				return;
			}
		} else if (i === "chore") {
			o = "chores";
			let e = d("is_free");
			if (c = {
				...c,
				title: u("title"),
				description: u("description"),
				icon: u("icon"),
				chore_image: u("chore_image") || null,
				points: l("points"),
				assignee_ids: e ? [] : n.getAll("assignee_ids"),
				rotate: d("rotate"),
				schedule: u("schedule"),
				weekdays: n.getAll("weekdays").map(Number),
				month_day: l("month_day") || null,
				interval_days: l("interval_days"),
				due_date: u("due_date") || null,
				due_time: u("due_time") || null,
				created: a.created || F(/* @__PURE__ */ new Date()),
				shared: d("shared"),
				is_free: e,
				retry_allowed: d("retry_allowed"),
				retry_minutes: l("retry_minutes") || 60,
				daypart: u("daypart") || "custom",
				expires_at: e && u("expires_at") || null,
				continuous: d("continuous"),
				alarm_enabled: d("notify"),
				alarm_time: u("alarm_time") || "09:00",
				notify_to: u("notify_to") || "people",
				tag_id: u("tag_id") || null,
				alarm_person_ids: e ? n.getAll("alarm_person_ids") : []
			}, !e && !c.assignee_ids.length) {
				this.error = this.tm("Choose at least one family member.");
				return;
			}
			if (c.rotate && !e) {
				let e = u("rotation_start_person_id");
				if (!e) {
					this.error = this.s("Choose who the routine starts with.", "Kies bij wie de routine begint.");
					return;
				}
				let t = c.assignee_ids.indexOf(e);
				if (t < 0) {
					this.error = this.s("Start person must be one of the selected family members.", "De startpersoon moet bij de gekozen familieleden horen.");
					return;
				}
				c.rotation_index = t;
			}
			c.schedule === "monthly" && [
				29,
				30,
				31
			].includes(c.month_day) && (this.notice = this.tm("Heads up: this routine will not appear in months without that day."));
		} else if (i === "points") {
			await this.action(() => this._hass.callWS({
				type: "family_organizer/adjust_points",
				person_id: u("person_id"),
				points: l("points"),
				note: u("note")
			}), this.languageCode === "nl" ? "Punten aangepast" : "Points adjusted", !0);
			return;
		} else if (i === "reward") {
			if (o = "chores", s = "rewards", c = {
				...c,
				name: u("name"),
				coins: Math.max(1, l("coins")),
				image: a.image || u("image") || null
			}, !c.name) {
				this.error = this.s("Give the prize a name.", "Geef de prijs een naam.");
				return;
			}
		} else if (i === "recipe") {
			o = "recipes";
			let e = this.ingredientDraft.map(({ _originalIngredient: e, ...t }) => {
				let n = {
					...t,
					amount: Number(t.amount),
					unit: String(t.unit || "").trim(),
					name: String(t.name || "").trim()
				}, r = e && Qn(e, this.settingsData.recipe_unit_system || "metric");
				return r && n.amount === Number(r.amount) && n.unit === (r.unit || "") && n.name === r.name ? e : n;
			});
			if (e.some((e) => !e.name || !Number.isFinite(e.amount) || e.amount < 0)) {
				this.error = this.s("Enter a name and a valid quantity for each ingredient.", "Vul voor elk ingrediënt een naam en een geldig aantal in.");
				return;
			}
			c = {
				...c,
				title: u("title"),
				tags: u("tags").split(",").map((e) => e.trim()).filter(Boolean),
				category_ids: n.getAll("category_ids"),
				image: u("image") || (this.remoteImage(a.image) ? null : a.image || null),
				prep_time: l("prep_time"),
				cook_time: l("cook_time"),
				servings: l("servings"),
				ingredients: e,
				steps: u("steps").split(/\r?\n/).map((e) => e.trim()).filter(Boolean),
				shared: d("shared")
			};
		} else if (i === "category") o = "recipes", s = "categories", c = {
			...c,
			name: u("name"),
			parent_id: u("parent_id") || null
		};
		else if (i === "calendar-category") o = "calendar", s = "categories", c = {
			...c,
			name: u("name"),
			icon: u("icon") || "🗒",
			color: u("color") || "#64748b"
		};
		else if (i === "calendar-source") {
			if (o = "calendar", s = "sources", c = {
				...c,
				name: u("name"),
				color: u("color") || "#64748b"
			}, !c.name) {
				this.error = this.s("Give the calendar a name.", "Geef de agenda een naam.");
				return;
			}
		} else if (i === "contact") {
			o = "contacts";
			let e = u("travel_minutes");
			c = {
				...c,
				name: u("name"),
				address: u("address"),
				phone: u("phone"),
				birthday: u("birthday") || null,
				travel_minutes: e === "" ? null : Number(e),
				notes: u("notes")
			};
		} else if (i === "person") {
			o = "people";
			let e = {}, t = u("role"), n = t === "parent" || t === "parent_admin";
			Qi.forEach((t) => {
				let n = u(t);
				n !== "default" && (e[t] = n === "allow");
			}), c = {
				...c,
				name: u("name"),
				initials: u("name").split(/\s+/).map((e) => e[0]).join("").slice(0, 2).toUpperCase(),
				color: u("color"),
				profile_picture: u("profile_picture") || null,
				user_id: u("user_id") || null,
				sync_picture: d("sync_picture"),
				birthday: u("birthday") || null,
				role: t,
				permissions: e,
				pin: n ? u("pin") : "",
				clear_pin: !n || d("clear_pin"),
				shared: !0
			};
		} else if (i === "scan") {
			let e = this.scannedEvents(u, n.getAll("person_ids").map(String));
			if (typeof e == "string") {
				this.error = e;
				return;
			}
			await this.action(async () => {
				for (let t of e) await this._hass.callWS({
					type: "family_organizer/create",
					resource: "calendar",
					item: t
				});
			}, this.s("Added to your calendar", "Toegevoegd aan je agenda"), !0);
			return;
		} else if (i === "ai") {
			await this.action(() => this._hass.callWS({
				type: "family_organizer/settings",
				settings: { ai_task_entity: u("ai_task_entity") }
			}), this.s("Saved", "Opgeslagen"), !0);
			return;
		} else if (i === "offers") {
			let e = n.getAll("offer_stores").map(String), t = n.getAll("offer_lists").map(String), r = this.offerLists().filter((e) => t.includes(e.id) !== !!e.offers);
			await this.action(async () => {
				await this._hass.callWS({
					type: "family_organizer/settings",
					settings: {
						...this.offerStores?.stores?.length ? { offer_stores: e } : {},
						offer_ai: d("offer_ai")
					}
				});
				for (let e of r) await this.mutate("groceries", {
					id: e.id,
					offers: t.includes(e.id)
				}, "lists");
			}, this.s("Offers saved", "Aanbiedingen opgeslagen"), !0);
			return;
		} else if (i === "photo-frame") {
			let e = this.folderPath.at(-1);
			if (!e) {
				this.error = this.s("Open a folder first.", "Open eerst een map.");
				return;
			}
			await this.action(() => this._hass.callWS({
				type: "family_organizer/settings",
				settings: {
					photo_folder: e.media_content_id,
					photo_folder_name: String(e.title)
				}
			}), this.s("Saved", "Opgeslagen"), !0);
			return;
		} else if (i === "ha-calendars") {
			let e = this.haCalendars || [], t = e.map((e) => e.entity_id).filter((e) => d(`use_${e}`)).map((e) => ({
				entity_id: e,
				person_id: u(`person_${e}`) || null,
				notify: u(`notify_${e}`),
				color: u(`color_${e}`)
			})), n = (this.settingsData.ha_calendars || []).filter((t) => !e.some((e) => e.entity_id === t.entity_id));
			await this.action(() => this._hass.callWS({
				type: "family_organizer/settings",
				settings: { ha_calendars: [...t, ...n] }
			}), this.s("Calendars saved", "Agenda’s opgeslagen"), !0);
			return;
		} else if (i === "week-groceries") {
			let e = n.getAll("meal_ids").map(String);
			if (!e.length) {
				this.error = this.s("Choose at least one meal.", "Kies minimaal één maaltijd.");
				return;
			}
			await this.action(() => this._hass.callWS({
				type: "family_organizer/meals_to_groceries",
				meal_ids: e,
				list_id: u("list_id")
			}), this.s("Ingredients added to your list", "Ingrediënten op je lijst gezet"), !0);
			return;
		} else if (i === "staples") {
			let e = n.getAll("staple_ids").map(String), t = u("name");
			await this.action(async () => {
				if (t) {
					let n = await this._hass.callWS({
						type: "family_organizer/create",
						resource: "groceries",
						collection: "staples",
						item: {
							name: t,
							quantity: l("quantity") || 1
						}
					});
					e.push(n.id);
				}
				e.length && await this._hass.callWS({
					type: "family_organizer/staples_to_groceries",
					staple_ids: e,
					list_id: a.list_id
				});
			}, this.s("Regular groceries added", "Vaste boodschappen toegevoegd"), !0);
			return;
		} else if (i === "notifications") {
			let e = {
				family_notify_services: n.getAll("family_notify_services").map(String),
				travel_prep_minutes: l("travel_prep_minutes"),
				reminders_enabled: d("reminders_enabled"),
				default_reminder_minutes: l("default_reminder_minutes"),
				chore_overdue_notify_enabled: d("chore_overdue_notify_enabled"),
				chore_overdue_extra_service: u("chore_overdue_extra_service"),
				daily_agenda_time: u("daily_agenda_time")
			}, t = this.can("manage_people") ? this.people.filter((e) => u(`device_${e.id}`) !== (e.notify_service || "")) : [];
			await this.action(async () => {
				await this._hass.callWS({
					type: "family_organizer/settings",
					settings: e
				});
				for (let e of t) await this._hass.callWS({
					type: "family_organizer/update",
					resource: "people",
					item_id: e.id,
					item: { notify_service: u(`device_${e.id}`) }
				});
			}, this.s("Notifications saved", "Meldingen opgeslagen"), !0);
			return;
		} else if (i === "preferences") {
			let e = {};
			if ([
				"overview_position",
				"week_start",
				"time_format",
				"default_calendar_view",
				"calendar_list_mode",
				"default_grocery_list_id",
				"competition_default",
				"language",
				"theme",
				"palette",
				"layout",
				"recipe_unit_system"
			].forEach((t) => e[t] = u(t)), e.overview_collapsed = d("overview_collapsed"), e.show_calendar_day_view = d("show_calendar_day_view"), e.show_calendar_week_view = d("show_calendar_week_view"), e.show_calendar_export = d("show_calendar_export"), e.sync_interval = l("sync_interval"), e.chore_completion_sound_enabled = d("chore_completion_sound_enabled"), e.chore_completion_sound_data = u("chore_completion_sound_data"), e.meal_slots = n.getAll("meal_slots").map((e) => String(e)), e.stores = u("stores").split(",").map((e) => e.trim()).filter(Boolean), e.chore_dayparts = {
				morning: {
					start: u("daypart_morning_start") || "07:00",
					end: u("daypart_morning_end") || "11:59"
				},
				afternoon: {
					start: u("daypart_afternoon_start") || "12:00",
					end: u("daypart_afternoon_end") || "17:59"
				},
				evening: {
					start: u("daypart_evening_start") || "18:00",
					end: u("daypart_evening_end") || "23:59"
				}
			}, !e.meal_slots.length) {
				this.error = this.tm("Enter at least one meal slot.");
				return;
			}
			e.default_calendar_view = this.normalizedCalendarView(e.default_calendar_view || "list", e);
			try {
				new Intl.DateTimeFormat(e.language);
			} catch {
				this.error = this.tm("Enter a valid language code, such as en, de or fr.");
				return;
			}
			await this.action(() => this._hass.callWS({
				type: "family_organizer/settings",
				settings: e
			}), this.languageCode === "nl" ? "Voorkeuren opgeslagen" : "Preferences saved", !0) && (this.localOverview = void 0, this.calendarView = this.normalizedCalendarView(e.default_calendar_view || this.calendarView, e), Fi({
				theme: e.theme,
				palette: e.palette,
				menu: Ai(e.layout)
			}));
			return;
		}
		o && ([
			"occurrence_start",
			"occurrence_end",
			"unsupported_recurrence",
			"day",
			"start_time",
			"end_time"
		].forEach((e) => {
			o === "calendar" && delete c[e];
		}), await this.action(() => this.mutate(o, c, s), a.id ? this.languageCode === "nl" ? "Wijzigingen opgeslagen" : "Changes saved" : this.languageCode === "nl" ? "Toegevoegd aan je gezinsorganizer" : "Added to your family organizer", !0));
	}
	render() {
		let e = [...$i, ...ea].find((e) => e.id === this.page), { skin: t, look: n } = ji(this.look.palette, this.look.theme, this._hass?.themes?.darkMode), r = this.look.menu === "top", i = this.look.menu === "bottom", a = [
			{
				label: this.x("Plan"),
				description: this.s("Calendar, daily planning and meals.", "Agenda, dagplanning en maaltijden."),
				pages: [
					"today",
					"calendar",
					"recipes"
				]
			},
			{
				label: this.x("Household"),
				description: this.s("Lists, chores and rewards.", "Lijstjes, klussen en beloningen."),
				pages: [
					"lists",
					"chores",
					"treasury",
					...this.seesFinances ? ["finance", "analysis"] : []
				]
			},
			{
				label: this.x("Keep in touch"),
				description: this.s("Contacts and settings.", "Contacten en instellingen."),
				pages: ["contacts", "settings"]
			}
		];
		return E`<div class="app" data-theme=${n} data-skin=${t || O} data-layout=${r ? "sweethome" : "classic"} data-bottom-nav=${i} data-menu=${this.look.menu}>
      <a class="skip-link" href="#main" @click=${(e) => {
			e.preventDefault(), this.renderRoot.querySelector("main").focus();
		}}>${this.t("skip_content")}</a>
      ${r ? this.sweetHeader() : E`<aside class="sidebar"><a class="brand" href="#fo/today" @click=${() => this.navigate("today")}><span class="brand-symbol">⌂</span><span>Family<br><strong>Planner</strong></span></a><p class="eyebrow">${this.x("Daily planning made calm")}</p>
        <button class="quick-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><span aria-hidden="true">+</span> ${this.t("quick_add")}</button>
        ${a.map((e) => E`<div class="sidebar-family"><span class="eyebrow">${e.label}</span><nav aria-label=${e.label}>${e.pages.map((e) => {
			let t = $i.find((t) => t.id === e);
			return E`<button class=${this.page === t.id ? "active" : ""} aria-current=${this.page === t.id ? "page" : O} @click=${() => this.navigate(t.id)}><span class="nav-icon" aria-hidden="true">${t.icon}</span>${this.pageName(t.id, t.name)}</button>`;
		})}</nav><p>${e.description}</p></div>`)}
        ${this.houseButton("sidebar-ha-menu")}${this.haMenuButton()}
        <small class="sidebar-note">${this.t("made_together")}</small>
      </aside>`}
      <div class="workspace">${r ? O : this.bar()}${r ? E`<h1 class="sr-only">${this.pageName(this.page, e.name)}</h1>` : this.page === "calendar" || this.page === "today" ? O : E`<header class="topbar"><div><h1>${this.pageName(e.id, e.name)}</h1><p>${this.pageSubtitle(e.id, e.subtitle)}</p></div></header>`}
        <main id="main" tabindex="-1" aria-busy=${this.loading || this.saving}>
          ${this.error && !this.editor ? E`<div class="banner error" role="alert"><span>${this.error}</span><button @click=${() => void this.load()}>${this.t("retry")}</button></div>` : O}
          ${this.loading ? E`<div class="empty loading" role="status"><span class="spinner"></span><h2>${this.t("getting_together")}</h2><p>${this.t("loading_copy")}</p></div>` : this.data.people ? this.renderPage() : E`<div class="empty"><h2>${this.t("could_not_load")}</h2><p>${this.t("check_connection_permissions")}</p><button class="primary" @click=${() => void this.load()}>${this.t("try_again")}</button></div>`}
        </main>
      </div>
      ${r ? O : i ? this.floatingNavigationBar() : E`<nav class="mobile-nav" aria-label=${this.x("Mobile navigation")}>${this.menuPages.map((e) => E`<button class=${this.page === e.id ? "active" : ""} aria-current=${this.page === e.id ? "page" : O} @click=${() => this.navigate(e.id)}><span aria-hidden="true">${e.icon}</span>${this.pageName(e.id, e.name)}</button>`)}${this.houseButton()}${this.haMenuButton(!0)}</nav>`}
      ${this.editor ? this.dialog() : O}
      ${this.frame ? this.photoFrame() : O}
      <family-organizer-doorbell .hass=${this._hass} .language=${this.locale} ?twelve=${this.settingsData.time_format === "12"}></family-organizer-doorbell>
    </div>`;
	}
	async exportCalendar() {
		try {
			let e = await this._hass.fetchWithAuth("/api/family_organizer/calendar.ics");
			if (!e.ok) throw Error(await e.text());
			let t = URL.createObjectURL(await e.blob()), n = document.createElement("a");
			n.href = t, n.download = "family-organizer.ics", n.click(), setTimeout(() => URL.revokeObjectURL(t), 1e3), this.notice = this.t("calendar_exported");
		} catch (e) {
			this.error = `${this.t("could_not_export_calendar")}: ${e.message}`;
		}
	}
	haMenuButton(e = !1) {
		return E`<button type="button" class=${`ha-shell-menu ${e ? "" : "sidebar-ha-menu"}`} ?disabled=${zn()} aria-label=${this.kiosk.open ? this.s("Hide the menu of Home Assistant", "Menu van Home Assistant verbergen") : this.t("open_ha_navigation")} @click=${() => this.kiosk.press()}><span class="ha-menu-icon" aria-hidden="true"></span><span>${e ? this.t("ha_menu") : this.t("home_assistant")}</span></button>`;
	}
	kioskChoice() {
		let e = this.s("Kiosk mode", "Kiosk mode"), t = wn(), n = Dn(this._hass);
		return E`<h4 class="layout-title">${e}</h4><div class="theme-options layout-options" role="group" aria-label=${e}>${[!1, !0].map((e) => E`<button class=${t === e ? "active" : ""} aria-pressed=${t === e} ?disabled=${!n} @click=${() => Tn(e)}><ha-icon icon=${e ? "mdi:fullscreen" : "mdi:dock-left"} aria-hidden="true"></ha-icon>${e ? this.s("On", "Aan") : this.s("Off", "Uit")}</button>`)}</div>
      <p class="muted">${n ? this.s("The menu of Home Assistant disappears on this device. The button Home Assistant brings it back, and after a minute without touching the screen it goes away again.", "Het menu van Home Assistant verdwijnt op dit apparaat. Met de knop Home Assistant haal je het terug, en na een minuut niets doen verdwijnt het weer.") : this.s("This needs Home Assistant 2026.1 or newer.", "Hiervoor is Home Assistant 2026.1 of nieuwer nodig.")}</p>`;
	}
	lookChoice(e, t, n) {
		return E`<h4 class="layout-title">${e}</h4><div class="theme-options layout-options" role="group" aria-label=${e}>${n.map((e) => E`<button class=${this.look[t] === e.id ? "active" : ""} aria-pressed=${this.look[t] === e.id} @click=${() => Fi({ [t]: e.id })}><span aria-hidden="true">${e.icon}</span>${this.s(e.en, e.nl)}</button>`)}</div>`;
	}
	floatingNavigationBar() {
		return E`<nav class="floating-nav" aria-label=${this.x("Navigation")}><button class="floating-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><span aria-hidden="true">+</span><span>${this.t("quick_add")}</span></button>${this.menuPages.map((e) => E`<button class=${this.page === e.id ? "active" : ""} aria-current=${this.page === e.id ? "page" : O} @click=${() => this.navigate(e.id)}><span aria-hidden="true">${e.icon}</span><span>${this.pageName(e.id, e.name)}</span></button>`)}${this.houseButton()}${this.haMenuButton()}</nav>`;
	}
	get housePath() {
		let e = this.homePanel;
		return e ? `/${e}` : this.sweetHome?.path;
	}
	get homePanel() {
		return ["family-home", "family-house"].find((e) => this._hass?.panels?.[e]);
	}
	houseButton(e = "") {
		let t = this.housePath;
		return t ? E`<button type="button" class=${`ha-shell-menu house-button ${e}`} @click=${() => yi(t)}><ha-icon icon="mdi:home-city" aria-hidden="true"></ha-icon><span>${this.s("House", "Huis")}</span></button>` : O;
	}
	titleIcon(e, t) {
		return this.look.menu === "top" ? E`<span class="list-card-icon" style=${`--list-color:${t}`}><ha-icon icon=${e} aria-hidden="true"></ha-icon></span>` : O;
	}
	todayHeading(e, t, n, r, i, a) {
		return this.look.menu === "top" ? E`<div class="title-row">${this.titleIcon(e, t)}<h3>${n}</h3>${r ? E`<span class="list-card-count" style=${`--list-color:${t}`}>${r}</span>` : O}</div>` : E`<div><span class="eyebrow">${i}</span><h3>${a}</h3></div>`;
	}
	sweetHeader() {
		let e = /* @__PURE__ */ new Date(), t = F(e), n = e.getHours(), r = this.housePath;
		this.x(n < 12 ? "Good morning" : n < 18 ? "Good afternoon" : "Good evening"), Et((this.data.calendar?.items || []).filter((e) => e.shared !== !1 && !e.all_day), t, t).filter((t) => new Date(t.start) > e).sort((e, t) => String(e.start).localeCompare(String(t.start)))[0];
		let i = (this.data.groceries?.meal_slots || []).find((e) => e.day === t && (e.slot || e.meal) === "dinner");
		return i && (i.title || (this.data.recipes?.items || []).find((e) => e.id === i.recipe_id)?.title), E`<header class="sweet-header">${this.bar()}
      <nav class="sweet-tabs" aria-label=${this.x("Navigation")}>${this.menuPages.map((e) => E`<button class=${this.page === e.id ? "active" : ""} aria-current=${this.page === e.id ? "page" : O} aria-label=${this.pageName(e.id, e.name)} title=${this.pageName(e.id, e.name)} @click=${() => this.navigate(e.id)}><ha-icon icon=${ta[e.id]} aria-hidden="true"></ha-icon><span>${this.pageName(e.id, e.name)}</span></button>`)}<span class="sweet-tab-end">${r ? E`<button class="sweet-chip" style="--c:var(--green)" @click=${() => yi(r)}><ha-icon icon="mdi:home-city" aria-hidden="true"></ha-icon><span>${this.s("House", "Huis")}</span></button>` : O}
          <button class="sweet-chip sweet-add" @click=${() => this.openEditor("quick")} ?disabled=${this.loading || this.saving || !this.data.people}><ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon><span>${this.t("quick_add")}</span></button>
          ${this.haMenuButton()}</span></nav>
    </header>`;
	}
	settingsPinGate() {
		let e = this.people.filter((e) => ["parent", "parent_admin"].includes(e.role));
		return E`<section class="surface lock-screen"><h2>${this.s("Unlock settings", "Instellingen ontgrendelen")}</h2><p class="muted">${this.s("Enter a PIN from a parent or family administrator to open Settings.", "Voer een pincode van een ouder of gezinsbeheerder in om Instellingen te openen.")}</p>${e.length ? E`<form @submit=${(e) => void this.verifySettingsPin(e)}><label>${this.t("family_member")}<select name="person" @change=${(e) => this.switchSettingsPinPerson(e.target.value)}>${e.map((e) => E`<option value=${e.id} ?selected=${e.id === this.settingsPinPersonId}>${e.name}</option>`)}</select></label><label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8" autofocus></label><div class="dialog-footer"><button class="primary" type="submit" ?disabled=${this.saving}>${this.t("unlock")}</button></div></form>` : E`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`}</section>`;
	}
	renderPage() {
		switch (this.page) {
			case "today": return this.today();
			case "calendar": return this.calendar();
			case "lists": return this.lists();
			case "chores": return this.chores();
			case "recipes": return this.recipes();
			case "contacts": return this.contactsPage();
			case "treasury": return this.treasury();
			case "finance":
			case "analysis": return this.seesFinances ? E`<section><family-organizer-finance .analysis=${this.page === "analysis"} .hass=${this._hass} .language=${this.locale} .lists=${this.offerLists()} .canAdd=${this.can("manage_groceries")} @settings=${() => this.navigate("settings")}></family-organizer-finance></section>` : this.empty("Not for this account", "A parent can change that in Settings, with the family member.");
			case "purchases": return E`<section><button class="back-lists" @click=${() => this.navigate("lists")}>← ${this.pageName("lists", "Lists")}</button><family-organizer-finance start="receipts" .hass=${this._hass} .language=${this.locale} .lists=${this.offerLists()} .canAdd=${this.can("manage_groceries")} @settings=${() => this.navigate("settings")}></family-organizer-finance></section>`;
			default: return this.settingsOpen ? this.settings() : this.settingsPinGate();
		}
	}
	empty(e, t, n) {
		return E`<div class="empty"><span class="empty-icon" aria-hidden="true">✧</span><h3>${this.x(e)}</h3><p>${this.x(t)}</p>${n || O}</div>`;
	}
	addButton(e, t, n, r = {}) {
		return n ? E`<button class="primary" @click=${() => this.openEditor(t, r)}>+ ${this.x(e)}</button>` : O;
	}
	choresAdmins() {
		return this.people.filter((e) => ["parent", "parent_admin"].includes(e.role));
	}
	async verifyChoresPin(e) {
		if (e.preventDefault(), !this._hass || !this.choresPinPersonId) return;
		let t = e.currentTarget, n = String(new FormData(t).get("pin") || "").trim();
		if (!/^\d{4,8}$/.test(n)) {
			this.error = this.tm("Enter a 4 to 8 digit PIN.");
			return;
		}
		this.error = "", this.saving = !0;
		try {
			let e = this.people.find((e) => e.id === this.choresPinPersonId);
			if (!e || !["parent", "parent_admin"].includes(e.role)) {
				this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
				return;
			}
			if (await this._hass.callWS({
				type: "family_organizer/verify_pin",
				person_id: this.choresPinPersonId,
				pin: n
			}), this.choresManageUnlocked = !0, !this.isConnected || this.page !== "chores" || !this.choresManageOpen) {
				this.lockPin();
				return;
			}
			localStorage.setItem("family-organizer-chores-person-id", this.choresPinPersonId);
		} catch (e) {
			this.error = this.message(e);
		} finally {
			this.saving = !1;
		}
	}
	calendarCategories() {
		return Dt(this.data.calendar.categories, (e, t) => this.s(e, t));
	}
	calendarCategory(e) {
		return this.calendarCategories().find((t) => t.id === (e || "other")) || this.calendarCategories().at(-1);
	}
	calendarSourceSource(e) {
		return e?.source_type === "ics" ? "ics" : e?.source_type || "calendar";
	}
	toggleCalendarSource(e) {
		let t = new Set(this.hiddenCalendarSources);
		t.has(e) ? t.delete(e) : t.add(e), this.hiddenCalendarSources = t, Xi("family-organizer-hidden-calendar-sources", t);
	}
	toggleCalendarCategory(e) {
		let t = new Set(this.hiddenCalendarCategories);
		t.has(e) ? t.delete(e) : t.add(e), this.hiddenCalendarCategories = t, Xi("family-organizer-hidden-calendar-categories", t);
	}
	togglePersonFilter(e) {
		let t = new Set(this.personFilter);
		t.has(e) ? t.delete(e) : t.add(e), this.personFilter = t;
	}
	openDatePicker() {
		this.calendarOverlay = this.calendarOverlay === "date" ? null : "date";
	}
	openCalendarFilters() {
		this.calendarOverlay = this.calendarOverlay === "filters" ? null : "filters";
	}
	openCalendarViews() {
		this.calendarOverlay = this.calendarOverlay === "views" ? null : "views";
	}
	showCalendarDayView(e = this.settingsData) {
		return e.show_calendar_day_view !== !1;
	}
	showCalendarWeekView(e = this.settingsData) {
		return e.show_calendar_week_view !== !1;
	}
	showCalendarExport(e = this.settingsData) {
		return e.show_calendar_export !== !1;
	}
	availableCalendarViews(e = this.settingsData) {
		let t = [["list", this.s("List", "Lijst")], ["month", this.s("Month", "Maand")]];
		return this.showCalendarDayView(e) && t.splice(1, 0, ["day", this.s("Day", "Dag")]), this.showCalendarWeekView(e) && t.splice(this.showCalendarDayView(e) ? 2 : 1, 0, ["week", this.s("Week", "Week")]), t;
	}
	normalizedCalendarView(e, t = this.settingsData) {
		return new Set(this.availableCalendarViews(t).map(([e]) => e)).has(e) ? e : "list";
	}
	activeCalendarSources() {
		return (this.data.calendar.sources || []).filter((e) => !this.hiddenCalendarSources.has(e.id));
	}
	activeCalendarCategories() {
		return this.calendarCategories().filter((e) => !this.hiddenCalendarCategories.has(e.id));
	}
	filteredCalendarEvents(e) {
		return e.filter((e) => {
			let t = this.data.calendar.sources?.find((t) => t.id === e.source_id), n = this.calendarCategory(e.category);
			return (!this.personFilter.size || (e.person_ids || []).some((e) => this.personFilter.has(e))) && !this.hiddenCalendarSources.has(t?.id || "") && !this.hiddenCalendarCategories.has(n.id);
		});
	}
	calendarFilterSummary() {
		let e = [];
		for (let t of this.hiddenCalendarSources) e.push(`${this.s("Hidden", "Verborgen")} ${this.data.calendar.sources?.find((e) => e.id === t)?.name || t}`);
		for (let t of this.hiddenCalendarCategories) e.push(`${this.s("Hidden", "Verborgen")} ${this.calendarCategory(t).label}`);
		return this.personFilter.size && e.push(`${this.s("Members", "Leden")} ${[...this.personFilter].map((e) => this.person(e)?.name || e).join(", ")}`), e;
	}
	calendarHeader(e, t) {
		let n = this.date(this.selectedDay, {
			weekday: "long",
			month: "short",
			day: "numeric"
		}), r = this.personFilter.size === 1 ? this.person([...this.personFilter][0]) : void 0;
		return E`<div class="calendar-header"><button class="calendar-header-day" @click=${() => this.openDatePicker()}><span class="calendar-header-kicker">${this.s("Day", "Dag")}</span><strong>${n}</strong><small>${t}</small></button><div class="calendar-header-people">${this.people.map((e) => E`<button class=${this.personFilter.has(e.id) && r ? "calendar-person active" : "calendar-person"} style=${`--person-color:${this.color(e.color)}`} @click=${() => {
			this.selectTodayPerson(e.id), this.page = "today", this.navigate("today");
		}} title=${e.name}>${this.avatar(e.id)}</button>`)}</div><div class="calendar-header-actions"><button class="calendar-header-filter" @click=${() => this.openCalendarFilters()} aria-label=${this.s("Open filters", "Open filters")}><span aria-hidden="true">⚙</span><span>${this.s("Filters", "Filters")}</span></button><button class="calendar-header-add" ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", { day: this.selectedDay })} aria-label=${this.s("Add appointment", "Afspraak toevoegen")}><span aria-hidden="true">+</span><span>${this.s("Add appointment", "Afspraak toevoegen")}</span></button><div class="calendar-header-nav"><button class="icon-button" aria-label=${this.s("Previous period", "Vorige periode")} @click=${() => this.selectedDay = $e(this.selectedDay, e, -1)}>‹</button><button @click=${() => this.selectedDay = F(/* @__PURE__ */ new Date())}>${this.s("Today", "Vandaag")}</button><button class="icon-button" aria-label=${this.s("Next period", "Volgende periode")} @click=${() => this.selectedDay = $e(this.selectedDay, e, 1)}>›</button></div></div></div>`;
	}
	calendarFilterPanel(e) {
		let t = this.calendarFilterSummary(), n = (e) => this.togglePersonFilter(e);
		return this.calendarOverlay ? E`<div class="calendar-popup-backdrop" @click=${() => this.calendarOverlay = null}><section class="calendar-popup" role="dialog" aria-modal="true" @click=${(e) => e.stopPropagation()}><header class="calendar-popup-header"><div><span class="eyebrow">${this.s("Applied filters", "Toegepaste filters")}</span><p>${t.length ? t.join(" · ") : this.s("No filters applied", "Geen filters toegepast")}</p></div><button class="icon-button" @click=${() => this.calendarOverlay = null}>×</button></header><div class="segmented popup-tabs" role="tablist"><button class=${this.calendarOverlay === "filters" ? "active" : ""} aria-selected=${this.calendarOverlay === "filters"} @click=${() => this.openCalendarFilters()}>${this.s("Filters", "Filters")}</button><button class=${this.calendarOverlay === "views" ? "active" : ""} aria-selected=${this.calendarOverlay === "views"} @click=${() => this.openCalendarViews()}>${this.s("View options", "Weergave opties")}</button><button class=${this.calendarOverlay === "date" ? "active" : ""} aria-selected=${this.calendarOverlay === "date"} @click=${() => this.openDatePicker()}>${this.s("Date", "Datum")}</button></div>${this.calendarOverlay === "date" ? E`<div class="popup-section"><label>${this.s("Go to date", "Ga naar datum")}<input type="date" .value=${this.selectedDay} @change=${(e) => {
			let t = e.target.value;
			t && (this.selectedDay = t);
		}}></label></div>` : this.calendarOverlay === "views" ? E`<div class="popup-section"><div class="view-option-list">${this.availableCalendarViews().map(([t, n]) => E`<button class=${e === t ? "active" : ""} aria-pressed=${e === t} @click=${() => {
			this.calendarView = String(t), this.calendarOverlay = null;
		}}>${n}</button>`)}</div></div>` : E`<div class="popup-section"><label class="full-search">${this.s("Search events", "Zoek afspraken")}<input class="calendar-search" type="search" placeholder=${this.s("Search events…", "Zoek afspraken…")} .value=${this.calendarSearch} @input=${(e) => this.calendarSearch = e.target.value}></label><div class="popup-columns"><section><h4>${this.s("Agendas", "Agenda's")}</h4>${(this.data.calendar.sources || []).map((e) => E`<button class=${this.hiddenCalendarSources.has(e.id) ? "toggle-row hidden" : "toggle-row"} @click=${() => this.toggleCalendarSource(e.id)}><span><strong>${e.name}</strong><small>${this.calendarSourceSource(e)}</small></span><span aria-hidden="true">${this.hiddenCalendarSources.has(e.id) ? this.s("Hidden", "Verborgen") : this.s("Shown", "Zichtbaar")}</span></button>`)}<h4>${this.s("Categories", "Categorieën")}</h4>${this.calendarCategories().map((e) => E`<button class=${this.hiddenCalendarCategories.has(e.id) ? "toggle-row hidden" : "toggle-row"} @click=${() => this.toggleCalendarCategory(e.id)} style=${`--event-color:${e.color}`}><span><strong><span class="category-emoji" aria-hidden="true">${e.icon}</span>${e.label}</strong><small>${this.s("Use this color", "Gebruik deze kleur")}</small></span><span aria-hidden="true">${this.hiddenCalendarCategories.has(e.id) ? this.s("Hidden", "Verborgen") : this.s("Shown", "Zichtbaar")}</span></button>`)}${this.can("manage_calendar_all") ? E`<button class="text-button" @click=${() => this.openEditor("calendar-categories", {})}>${this.s("Manage categories", "Categorieën beheren")}</button>` : O}</section><section><h4>${this.s("Family members", "Gezinsleden")}</h4><button class=${this.personFilter.size ? "toggle-row" : "toggle-row active"} @click=${() => this.personFilter = /* @__PURE__ */ new Set()}><span><strong>${this.s("Everyone", "Iedereen")}</strong><small>${this.s("Show all appointments", "Toon alle afspraken")}</small></span><span aria-hidden="true">✓</span></button>${this.people.map((e) => E`<button class=${this.personFilter.has(e.id) ? "toggle-row active" : "toggle-row"} @click=${() => n(e.id)}><span><strong>${e.name}</strong><small>${this.personFilter.has(e.id) ? this.s("Visible", "Zichtbaar") : this.s("Hidden", "Verborgen")}</small></span>${this.avatar(e.id)}</button>`)}</section></div></div>`}</section></div>` : O;
	}
	calendar() {
		let e = this.normalizedCalendarView(this.calendarView), t = rt(this.selectedDay, e, this.firstDay), n = Et(this.data.calendar.items || [], t[0], t.at(-1)), r = this.calendarSearch.trim().toLowerCase(), i = this.filteredCalendarEvents(n).filter((e) => !r || [
			e.title,
			e.location,
			e.description
		].some((e) => String(e || "").toLowerCase().includes(r))), a = z(i, this.selectedDay), o = (this.data.calendar.items || []).filter((e) => Ct(e.recurrence) && (!this.personFilter.size || (e.person_ids || []).some((e) => this.personFilter.has(e)))), s = this.localOverview ?? this.settingsData.overview_collapsed, c = e === "month" ? this.date(this.selectedDay, {
			month: "long",
			year: "numeric"
		}) : e === "day" ? this.date(this.selectedDay) : `${this.date(t[0], {
			month: "short",
			day: "numeric"
		})} – ${this.date(t.at(-1), {
			month: "short",
			day: "numeric",
			year: "numeric"
		})}`;
		return E`<section aria-label=${this.s("Family calendar", "Gezinsagenda")}>${e === "list" ? O : this.calendarHeader(e, c)}${this.calendarFilterPanel(e)}<div class=${`calendar-shell overview-${this.settingsData.overview_position || "right"} ${s || this.settingsData.overview_position === "hidden" ? "overview-closed" : ""}`}><div class="calendar-surface">${this.calendarView === "month" ? E`<div class="weekday-row">${t.slice(0, 7).map((e) => E`<span>${this.date(e, { weekday: "short" })}</span>`)}</div><div class="month-grid">${t.map((e) => {
			let t = z(i, e);
			return E`<div class=${`month-cell ${e.slice(0, 7) === this.selectedDay.slice(0, 7) ? "" : "outside"} ${e === this.selectedDay ? "selected" : ""}`}>
            <div class="cell-heading"><button class=${e === F(/* @__PURE__ */ new Date()) ? "day-number today" : "day-number"} aria-label=${`${this.s("Agenda for", "Agenda voor")} ${this.date(e)}`} aria-pressed=${e === this.selectedDay} @click=${() => this.selectedDay = e}>${I(e).getDate()}</button>${this.canEvent() ? E`<button class="date-add" aria-label=${`${this.s("Add event on", "Afspraak toevoegen op")} ${this.date(e)}`} @click=${() => {
				this.selectedDay = e, this.openEditor("event", { day: e });
			}}>+</button>` : O}</div>
            <button class="cell-create" aria-label=${`${this.s("Create event on", "Afspraak maken op")} ${this.date(e)}`} ?disabled=${!this.canEvent()} @click=${() => {
				this.selectedDay = e, this.openEditor("event", { day: e });
			}}></button>
            <div class="cell-events">${t.slice(0, 3).map((e) => this.eventChip(e))}${t.length > 3 ? E`<button class="more-events" @click=${() => this.selectedDay = e}>+${t.length - 3} ${this.s("more", "meer")}</button>` : O}</div>
          </div>`;
		})}</div>` : e === "list" ? this.listView(t, i) : this.timeGrid(t, i)}
      </div>${this.settingsData.overview_position === "hidden" ? O : E`<aside class="agenda"><button class="agenda-toggle" aria-expanded=${!s} @click=${() => {
			this.localOverview = !s, this.requestUpdate(), this.can("manage_settings") && this.action(() => this._hass.callWS({
				type: "family_organizer/settings",
				settings: { overview_collapsed: !s }
			}), this.s("Overview updated", "Overzicht bijgewerkt"));
		}}>${s ? this.s("Show", "Toon") : this.s("Hide", "Verberg")} ${this.s("day agenda", "dagagenda")} <span aria-hidden="true">${s ? "+" : "−"}</span></button>${s ? O : E`<span class="eyebrow">${this.s("THE DAY AT A GLANCE", "DE DAG IN ÉÉN OOGOPSLAG")}</span><h2>${this.date(this.selectedDay, { weekday: "long" })}</h2><p class="muted">${this.date(this.selectedDay, {
			month: "long",
			day: "numeric"
		})} · ${a.length} ${this.s("events", "afspraken")}</p><div class="agenda-events">${a.length ? a.map((e) => E`<button class="agenda-event" style=${`--event-color:${this.eventColor(e)}`} @click=${() => this.openEditor("event-detail", e)}><span class="event-time">${e.all_day ? this.s("All day", "Hele dag") : this.time(e.occurrence_start)}</span><strong>${e.title}</strong><span class="muted">${e.location || this.s("No location", "Geen locatie")}</span><span class="event-people">${(e.person_ids || []).map((e) => this.avatar(e))}</span></button>`) : this.empty(this.s("Room to breathe", "Even rust"), this.personFilter.size ? this.s("No events for the selected family members.", "Geen afspraken voor de geselecteerde familieleden.") : this.s("Nothing on the calendar for this day.", "Geen afspraken op deze dag."))}</div>${this.addButton(this.s("Add an event", "Afspraak toevoegen"), "event", this.canEvent(), { day: this.selectedDay })}`}</aside>`}</div>
      <p class="calendar-hint">${this.s("Select a day number to see its agenda. Select an empty day or + to add an event.", "Selecteer een dagnummer om de agenda te zien. Kies een lege dag of + om een afspraak toe te voegen.")}</p>
      ${o.length ? E`<div class="banner recurrence-warning" role="status"><p>${this.s("These recurrence rules cannot be expanded in this calendar. Their original text is preserved; only the original event is shown when it falls in the displayed period.", "Deze herhaalregels kunnen in deze agenda niet worden uitgewerkt. De originele tekst blijft bewaard; alleen de originele afspraak wordt getoond als die binnen de periode valt.")}</p><ul>${o.map((e) => E`<li><strong>${e.title}</strong>: <code>${e.recurrence}</code></li>`)}</ul></div>` : O}
    </section>`;
	}
	listView(e, t) {
		let n = F(/* @__PURE__ */ new Date()), r = L(n, 1), i = (e) => e === n ? this.s("Today", "Vandaag") : e === r ? this.s("Tomorrow", "Morgen") : this.date(e, { weekday: "long" }), a = this.settingsData.calendar_list_mode === "all", o = e.map((e) => ({
			day: e,
			items: z(t, e)
		})).filter(({ day: e, items: t }) => a || t.length || e === n), s = E`<header class="list-hero" aria-label=${this.s("Agenda overview", "Agenda-overzicht")}>
        ${this.selectedDay === n ? E`<button class="list-hero-date compact" @click=${() => this.openDatePicker()} aria-label=${this.s("Select a date", "Kies een datum")}><ha-icon icon="mdi:calendar-search" aria-hidden="true"></ha-icon><span>${this.s("Today", "Vandaag")}</span></button>` : E`<button class="list-hero-date" @click=${() => this.openDatePicker()} aria-label=${this.s("Select a date", "Kies een datum")}>
          <p>${this.date(this.selectedDay, { weekday: "long" })}</p><strong>${this.date(this.selectedDay, { day: "numeric" })}</strong><span>${this.date(this.selectedDay, { month: "long" })}</span>
        </button>`}
        <div class="list-hero-people">${this.people.map((e) => E`<button class="list-hero-person" style=${`--person-color:${this.color(e.color)}`} @click=${() => {
			this.selectTodayPerson(e.id), this.page = "today", this.navigate("today");
		}} title=${e.name}>${this.avatar(e.id)}</button>`)}</div>
        <div class="list-hero-actions">
          <button class="list-hero-filter" @click=${() => this.openCalendarFilters()} aria-label=${this.s("Open filters", "Open filters")}><span aria-hidden="true">⚙</span><span>${this.s("Filters", "Filters")}</span></button>
          <button class="list-hero-add" ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", { day: this.selectedDay })} aria-label=${this.s("Add appointment", "Afspraak toevoegen")}><span aria-hidden="true">+</span><span>${this.s("Add appointment", "Afspraak toevoegen")}</span></button>
        </div>
      </header>`;
		return o.length ? E`<div class="list-view qudoo-list">
      ${s}
      ${o.map(({ day: e, items: t }) => E`<section class=${`list-day ${e === n ? "is-today" : ""}`}>
        <h3><span>${i(e)}</span><small>${this.date(e, {
			day: "numeric",
			month: "long"
		})}</small><span class="list-day-icon" aria-hidden="true">🗓</span></h3>
        ${t.length ? t.map((e) => this.listEvent(e)) : E`<p class="muted empty-day">${this.s("Nothing on the calendar for this day.", "Geen afspraken op deze dag.")}</p>`}
      </section>`)}</div>` : E`<div class="list-view qudoo-list">${s}${this.empty(this.s("Room to breathe", "Even rust"), this.calendarSearch ? this.s("No events match your search.", "Geen afspraken gevonden voor je zoekopdracht.") : this.s("Nothing planned in this period.", "Niets gepland in deze periode."))}</div>`;
	}
	listEvent(e) {
		let t = this.calendarCategory(e.category);
		return E`<button class="list-event" style=${`--event-color:${this.eventColor(e)}`} @click=${() => this.openEditor("event-detail", e)}>
      <span class="event-time">${e.all_day ? this.s("All day", "Hele dag") : `${this.time(e.occurrence_start)} - ${this.time(e.occurrence_end)}`}</span>
      <span class="event-type" aria-hidden="true">${E`<span class="event-category-icon">${t.icon}</span>`}</span>
      <span class="event-copy"><strong>${e.title}</strong>${e.location ? E`<small class="muted">${e.location}</small>` : O}</span>
      <span class="event-people">${(e.person_ids || []).map((e) => this.avatar(e))}</span>
    </button>`;
	}
	eventColor(e) {
		let t = e.category && e.category !== "other" ? this.calendarCategories().find((t) => t.id === e.category) : void 0, n = this.person(e.person_ids?.[0])?.color || (this.data.calendar.sources || []).find((t) => t.id === e.source_id)?.color;
		return t?.color || (n ? this.color(n) : this.calendarCategory("other").color);
	}
	eventChip(e, t = "") {
		let n = this.calendarCategory(e.category);
		return E`<button class=${`event-chip ${e.all_day ? "all-day-event" : ""}`} style=${`--event-color:${this.eventColor(e)};${t}`} @click=${() => this.openEditor("event-detail", e)} title=${`${e.all_day ? this.s("All day", "Hele dag") : this.time(e.occurrence_start)} · ${e.title}`}><span class="event-dot" aria-hidden="true"></span><span class="event-chip-icon" aria-hidden="true">${n.icon}</span><span>${e.all_day ? O : E`<time class="event-start" datetime=${e.occurrence_start}>${this.time(e.occurrence_start)}</time> `}<strong>${e.title}</strong></span>${e.recurrence ? E`<span aria-label=${this.s("Repeating event", "Herhalende afspraak")}>↻</span>` : O}</button>`;
	}
	timeGrid(e, t) {
		let n = Array.from({ length: 24 }, (e, t) => t), r = /* @__PURE__ */ new Date();
		return E`<div class="time-scroll"><div class="time-calendar" style=${`--days:${e.length}`}><div class="time-header"><span></span>${e.map((e) => E`<button class=${e === this.selectedDay ? "active" : ""} @click=${() => this.selectedDay = e}><small>${this.date(e, { weekday: "short" })}</small><strong class=${e === F(r) ? "today" : ""}>${I(e).getDate()}</strong></button>`)}</div><div class="all-day-row"><span>${this.x("All day")}</span>${e.map((e) => E`<div>${z(t, e).filter((e) => e.all_day).map((e) => this.eventChip(e))}</div>`)}</div>
      <div class="time-body"><div class="time-labels">${n.map((t) => E`<span>${this.time(`${e[0]}T${String(t).padStart(2, "0")}:00:00`)}</span>`)}</div>${e.map((e) => E`<div class="time-column">${n.map((t) => E`<button class="hour-slot" aria-label=${`${this.s("Add event", "Afspraak toevoegen")} ${this.date(e)} ${this.s("at", "om")} ${t}:00`} ?disabled=${!this.canEvent()} @click=${() => this.openEditor("event", {
			day: e,
			start_time: `${String(t).padStart(2, "0")}:00`,
			end_time: `${String(Math.min(t + 1, 23)).padStart(2, "0")}:${t === 23 ? "59" : "00"}`
		})}></button>`)}<div class="positioned-events">${Ot(z(t, e).filter((e) => !e.all_day)).map(({ event: t, lane: n, columns: r }, i) => {
			let a = new Date(t.occurrence_start), o = new Date(t.occurrence_end), s = F(a) < e ? 0 : a.getHours() * 60 + a.getMinutes(), c = F(o) > e ? 1440 : o.getHours() * 60 + o.getMinutes();
			return this.eventChip(t, `top:${s / 60 * 60}px;height:${Math.max(22, (c - s) / 60 * 60 - 2)}px;left:calc(${n / r * 100}% + 2px);width:calc(${100 / r}% - 4px);z-index:${i + 1}`);
		})}</div>${e === F(r) ? E`<div class="now-line" style=${`top:${(r.getHours() + r.getMinutes() / 60) * 60}px`} aria-label=${this.s("Current time", "Huidige tijd")}></div>` : O}</div>`)}</div></div></div>`;
	}
	step(e, t) {
		let n = Math.max(0, Number(e.quantity || 0) + t);
		this.action(() => this.mutate("groceries", {
			...e,
			quantity: n
		}));
	}
	lists() {
		let e = this.data.groceries, t = e.lists || [], n = this.can("manage_groceries"), r = this.look.menu === "top", i = (e) => e === "todo" ? this.s("To-Do", "Taken") : e === "shopping" ? this.s("Shopping", "Winkelen") : this.s("Groceries", "Boodschappen"), a = (t) => (e.items || []).filter((e) => e.list_id === t && (!this.groceryAssignee || e.assignee_id === this.groceryAssignee));
		return E`<section><div class="section-toolbar lists-toolbar"><div><span class="eyebrow">${this.x("LISTS")}</span><h2>${this.s("Lists", "Lijstjes")}</h2></div><div class="toolbar-actions"><label>${this.x("Assigned to")}<select .value=${this.groceryAssignee} @change=${(e) => this.groceryAssignee = e.target.value}><option value="">${this.x("Everyone")}</option>${this.peopleOptions()}</select></label><label class="check"><input type="checkbox" .checked=${this.groupAisles} @change=${(e) => {
			this.groupAisles = e.target.checked, localStorage.setItem("family-organizer-group-aisles", String(this.groupAisles));
		}}>${this.s("Sort by aisle", "Sorteer op schap")}</label></div></div>
      ${this.restockCard(n)}
      <div class="list-type-chips" role="group" aria-label=${this.s("Create a list", "Maak een lijst")}>${[
			"groceries",
			"shopping",
			"todo"
		].map((e) => E`<button class="chip" style=${`--list-color:${na[e][1]}`} ?disabled=${!n} @click=${() => this.openEditor("list", { list_type: e })}>+ ${i(e)}</button>`)}</div>
      <div class="lists-overview">${t.map((t) => {
			let i = t.list_type || "groceries", o = i !== "todo", s = a(t.id), c = e.aisle_memory || {}, l = s.filter((e) => !e.checked), u = s.filter((e) => e.checked), d = (e.items || []).some((e) => e.list_id === t.id && e.checked), f = (e) => {
				let i = o && t.offers && !e.checked ? this.itemOffers(e, n) : O;
				return E`<div class=${`list-item-row ${e.checked ? "checked" : ""} ${i === O ? "" : "with-offers"}`}><label class="check"><input type="checkbox" aria-label=${`${this.x("Mark")} ${e.name} ${this.x(e.checked ? "to buy" : "bought")}`} .checked=${P(!!e.checked)} ?disabled=${!n || this.saving} @change=${() => void this.action(() => this.mutate("groceries", {
					id: e.id,
					checked: !e.checked
				}), e.checked ? "Moved back to your list" : "Added to the basket")}><span>${e.name}${r && e.assignee_id ? E`<small class="list-item-person">${String(this.person(e.assignee_id)?.name || "").split(/\s+/)[0]}</small>` : O}</span></label>${o ? E`<div class="qty-stepper"><button class="icon-button" ?disabled=${!n || this.saving} aria-label=${`${this.x("Decrease")} ${e.name}`} @click=${() => this.step(e, -1)}>−</button><span>${R(Number(e.quantity))}</span><button class="icon-button" ?disabled=${!n || this.saving} aria-label=${`${this.x("Increase")} ${e.name}`} @click=${() => this.step(e, 1)}>+</button></div>` : O}${n ? E`<button class="icon-button" aria-label=${`${this.x("Edit")} ${e.name}`} @click=${() => this.openEditor("grocery", e)}>⋮</button>` : O}${i}</div>`;
			}, p = o ? s : l, m = this.s("Remove checked items", "Afgevinkte boodschappen weghalen");
			return E`<article class="surface list-card" style=${`--list-color:${(na[i] || na.groceries)[1]}`}><div class="list-card-heading">${r ? E`<span class="list-card-icon"><ha-icon icon=${(na[i] || na.groceries)[0]} aria-hidden="true"></ha-icon></span>` : O}<h3>${t.name}</h3>${r ? E`<span class="list-card-count">${l.length}<span> ${this.x("open")}</span></span>` : O}${n ? E`<div class="list-card-menu">${o ? E`<button class="icon-button" ?disabled=${!d || this.saving} aria-label=${`${m}: ${t.name}`} title=${m} @click=${() => void this.action(() => this._hass.callWS({
				type: "family_organizer/clear_checked_groceries",
				list_id: t.id
			}), this.s("Checked items removed", "Afgevinkte boodschappen verwijderd"))}><ha-icon icon="mdi:delete-sweep-outline" aria-hidden="true"></ha-icon></button>` : O}<button class="icon-button" aria-label=${`${this.x("Edit list")} ${t.name}`} @click=${() => this.openEditor("list", t)}>✎</button><button class="icon-button" ?disabled=${t.id === "default"} aria-label=${`${this.x("Delete list")} ${t.name}`} @click=${() => this.confirmDelete("groceries", t, "lists")}>×</button></div>` : O}</div>
          ${o && t.offers && (this.offers.loading || this.offers.failed) ? E`<p class="muted offer-status" role="status">${this.offers.loading ? this.s("Looking for offers…", "Aanbiedingen zoeken…") : this.offers.generated ? this.s("The offers could not be renewed, so some may be out of date.", "De aanbiedingen konden niet worden ververst en zijn misschien verouderd.") : this.s("The offers cannot be loaded right now.", "De aanbiedingen zijn nu niet op te halen.")}</p>` : O}
          <div class="list-card-items">${p.length ? o && this.groupAisles ? E`${Ki(l, c).map((e) => E`<h4 class="aisle">${Wi(e.id, this.languageCode === "nl")}</h4>${e.items.map(f)}`)}${u.length ? E`<h4 class="aisle">${this.s("In the basket", "In de mand")}</h4>${u.map(f)}` : O}` : p.map(f) : E`<p class="muted list-card-empty">${this.x("Nothing here yet.")}</p>`}</div>
          ${n ? E`<button class="text-button" @click=${() => this.openEditor("grocery", {
				list_id: t.id,
				list_type: i
			})}>+ ${this.s("Add", "Toevoegen")}</button>${o ? E`<button class="text-button" @click=${() => this.openEditor("staples", { list_id: t.id })}>★ ${this.s("Regular groceries", "Vaste boodschappen")}</button>` : O}` : O}
          ${!o && u.length ? E`<details class="list-card-done"><summary>${this.s("Done", "Voltooid")} (${u.length})</summary>${u.map(f)}</details>` : O}
        </article>`;
		})}</div>
      <div class="lists-footer">${this.seesFinances ? E`<button @click=${() => this.navigate("purchases")}>${this.s("Receipts →", "Bonnen →")}</button>` : O}<button @click=${() => this.navigate("recipes")}>${this.x("Meal planner & recipes →")}</button></div></section>`;
	}
	offerLists() {
		return (this.data.groceries.lists || []).filter((e) => e.list_type !== "todo");
	}
	money(e) {
		return new Intl.NumberFormat(this.locale, {
			style: "currency",
			currency: "EUR"
		}).format(e);
	}
	offerDate(e) {
		let t = (e) => this.date(e, {
			weekday: "short",
			day: "numeric",
			month: "short"
		});
		return e.upcoming ? e.valid_from ? `${this.s("from", "vanaf")} ${t(e.valid_from)}` : this.s("next week", "volgende week") : e.valid_until ? e.valid_until === F(/* @__PURE__ */ new Date()) ? this.s("last day", "laatste dag") : `${this.s("until", "t/m")} ${t(e.valid_until)}` : "";
	}
	offerDeal(e) {
		return e.deal_text || (e.discount ? `${e.discount}% ${this.s("off", "korting")}` : this.s("On offer", "Aanbieding"));
	}
	itemOffers(e, t) {
		let n = this.offers.items?.[e.id], r = this.offers.suggestions?.[e.id];
		if (!n && !r) return O;
		let i = n?.offers[0], a = n?.wait, o = a?.valid_from ? `${this.s("from", "vanaf")} ${this.date(a.valid_from, {
			weekday: "short",
			day: "numeric",
			month: "short"
		})}` : this.s("next week", "volgende week"), s = (t) => void this.action(() => this._hass.callWS({
			type: "family_organizer/offer_choice",
			item_id: e.id,
			suggestion: r,
			accept: t
		}), t ? this.s("Changed", "Aangepast") : this.s("Kept as it is", "Zo gelaten"));
		return E`<div class="item-offers">
      ${r ? E`<p class="offer-suggestion"><span>${this.s("Did you mean", "Bedoel je")} <strong>${r}</strong>?</span>${t ? E`<button ?disabled=${this.saving} aria-label=${`${this.s("Yes, change", "Ja, wijzig")} ${e.name} ${this.s("to", "in")} ${r}`} @click=${() => s(!0)}>${this.s("Yes", "Ja")}</button><button ?disabled=${this.saving} aria-label=${`${this.s("No, keep", "Nee, laat staan:")} ${e.name}`} @click=${() => s(!1)}>${this.s("No", "Nee")}</button>` : O}</p>` : O}
      ${a ? E`<p class="offer-wait"><ha-icon icon="mdi:clock-outline" aria-hidden="true"></ha-icon><span><strong>${this.s("Waiting may pay off", "Wachten kan lonen")}</strong>${i.upcoming && i.store === a.store && i.title === a.title ? E`: ${this.s("this offer starts", "deze actie geldt")} ${o}` : E`: ${this.offerDeal(a)} ${this.s("at", "bij")} ${a.store} ${o}<small>${a.title}</small>`}</span></p>` : O}
      ${i ? E`<details><summary><ha-icon icon="mdi:tag-outline" aria-hidden="true"></ha-icon><span class="offer-best"><strong>${i.store}</strong> · ${this.offerDeal(i)}${this.offerDate(i) ? ` · ${this.offerDate(i)}` : ""}<small>${i.title}</small></span>${n.count > 1 ? E`<span class="offer-more" aria-label=${`${n.count - 1} ${this.s("more offers", "andere aanbiedingen")}`}>+${n.count - 1}</span>` : O}</summary>
        <ul>${n.offers.map((e) => E`<li><strong>${e.url ? E`<a href=${e.url} target="_blank" rel="noopener noreferrer">${e.title}</a>` : e.title}</strong>${e.size ? E` <span class="muted">${e.size}</span>` : O}<span>${e.store} · ${this.offerDeal(e)}${e.price_now ? E` · ${this.money(e.price_now)}` : O}${e.price_was && e.price_was > (e.price_now || 0) ? E` <s>${this.money(e.price_was)}</s>` : O}</span>${this.offerDate(e) ? E`<span class="muted">${this.offerDate(e)}</span>` : O}${e.general ? E`<span class="muted">${this.s("Offer for a whole brand: check that your product is included.", "Actie voor een heel merk: controleer of jouw product meedoet.")}</span>` : O}</li>`)}</ul>
        ${n.count > n.offers.length ? E`<p class="muted">${this.s(`And ${n.count - n.offers.length} more.`, `En nog ${n.count - n.offers.length} andere.`)}</p>` : O}</details>` : O}
    </div>`;
	}
	offerFields() {
		let e = this.settingsData, t = this.offerStores;
		if (!t) return E`<p class="muted full" role="status">${this.s("Getting the shops…", "Winkels ophalen…")}</p>`;
		let n = e.offer_stores || [], r = [...t.stores, ...t.stores.length ? n.filter((e) => !t.stores.some((t) => t.name === e)).map((e) => ({ name: e })) : []], i = this.offerLists();
		return E`<fieldset class="full"><legend>${this.s("Shops", "Winkels")}</legend>${r.length ? E`<div class="checkbox-group">${r.map((e) => E`<label class="check"><input type="checkbox" name="offer_stores" value=${e.name} ?checked=${n.includes(e.name)}>${e.name}${e.failed ? E`<span class="muted">(${this.s("no offers right now", "nu geen aanbiedingen")})</span>` : O}</label>`)}</div><p class="muted">${this.s("Nothing ticked: all shops.", "Niets aangevinkt: alle winkels.")}</p>` : E`<p role="status">${this.s("The shops cannot be loaded right now. Try again later.", "De winkels zijn nu niet op te halen. Probeer het later opnieuw.")}</p>`}</fieldset>
      <fieldset class="full"><legend>${this.s("Show offers on", "Aanbiedingen tonen op")}</legend><div class="checkbox-group">${i.map((e) => E`<label class="check"><input type="checkbox" name="offer_lists" value=${e.id} ?checked=${!!e.offers}>${e.name}</label>`)}</div></fieldset>
      <label class="check full"><input type="checkbox" name="offer_ai" ?checked=${e.offer_ai !== !1}>${this.s("Let the AI help with words that are not recognised", "Laat de AI meekijken bij woorden die niet herkend worden")}</label>
      <p class="muted full">${t.ai ? this.s("Only the names of items that are not recognised are sent, never the whole list. With a cloud AI they go to that company.", "Alleen de namen van niet-herkende items gaan mee, nooit de hele lijst. Bij een cloud-AI gaan ze naar dat bedrijf.") : this.s("Home Assistant has no AI yet. Spelling mistakes are still recognised without one.", "Home Assistant heeft nog geen AI. Typefouten worden ook zonder AI herkend.")}</p>
      <p class="muted full">${this.s("The offers are Dutch and come from the Bonusscanner project.", "De aanbiedingen komen van het project Bonusscanner.")}${t.generated ? ` ${this.s("Updated", "Bijgewerkt")}: ${new Date(t.generated).toLocaleString(this.locale, {
			dateStyle: "medium",
			timeStyle: "short"
		})}.` : ""}</p>`;
	}
	weekMeals(e) {
		let t = L(e, 6);
		return (this.data.groceries.meal_slots || []).filter((n) => n.recipe_id && n.day >= e && n.day <= t && (this.data.recipes.items || []).some((e) => e.id === n.recipe_id)).sort((e, t) => e.day.localeCompare(t.day));
	}
	shoppingListOptions() {
		return (this.data.groceries.lists || []).filter((e) => e.list_type !== "todo").map((e) => [e.id, e.name]);
	}
	mealPlanner() {
		let e = this.data.groceries, t = L(nt(F(/* @__PURE__ */ new Date()), this.firstDay), this.mealWeek * 7), n = e.meal_slots || e.meal_plans || [];
		return E`<div class="section-toolbar meal-heading"><div><span class="eyebrow">${this.x("LESS “WHAT’S FOR DINNER?”")}</span><h2>${this.titleIcon("mdi:silverware-fork-knife", "var(--amber)")}${this.x("Your weekly meal plan")}</h2></div><div class="date-navigation"><button class="icon-button" aria-label=${this.x("Previous meal week")} @click=${() => this.mealWeek--}>‹</button><button @click=${() => this.mealWeek = 0}>${this.x("This week")}</button><button class="icon-button" aria-label=${this.x("Next meal week")} @click=${() => this.mealWeek++}>›</button>${this.can("manage_groceries") ? E`<button class="primary" ?disabled=${!this.weekMeals(t).length} @click=${() => this.openEditor("week-groceries", { start: t })}>${this.s("Week to shopping list", "Week naar boodschappenlijst")}</button>` : O}</div></div>
      <div class="meal-grid">${Array.from({ length: 7 }, (e, r) => {
			let i = L(t, r);
			return E`<article class=${`meal-day ${i === F(/* @__PURE__ */ new Date()) ? "meal-today" : ""}`}><header><span>${this.date(i, { weekday: "short" })}</span><strong>${I(i).getDate()}</strong></header>${(this.settingsData.meal_slots || [
				"breakfast",
				"lunch",
				"dinner"
			]).map((e) => {
				let t = n.find((t) => t.day === i && (t.slot || t.meal) === e);
				return E`<div class="meal-slot"><span class="eyebrow">${this.x(e)}</span>${t ? E`<button class="meal-title" @click=${() => this.can("manage_meal_plan") ? this.openEditor("meal", t) : t.recipe_id ? this.navigate("recipes", t.recipe_id) : void 0}>${t.title}<small>${R(Number(t.servings || 1))} ${this.x("servings")}</small></button>${t.recipe_id ? E`<button class="text-button" @click=${() => this.navigate("recipes", t.recipe_id)}>${this.x("Recipe →")}</button>` : O}${this.can("manage_meal_plan") ? E`<button class="text-button danger" aria-label=${`${this.x("Remove")} ${t.title} · ${i} ${this.x(e)}`} @click=${() => this.confirmDelete("groceries", t, "meal_slots")}>${this.x("Remove")}</button>` : O}` : this.can("manage_meal_plan") ? E`<button class="meal-empty" aria-label=${`${this.x("Plan")} ${this.x(e)} ${this.x("on")} ${this.date(i)}`} @click=${() => this.openEditor("meal", {
					day: i,
					slot: e,
					servings: 4
				})}>+ ${this.x("Plan meal")}</button>` : E`<span class="muted">${this.x("Not planned")}</span>`}</div>`;
			})}</article>`;
		})}</div>`;
	}
	choreIcon(e) {
		return e.chore_image ? E`<img class="chore-image" src=${e.chore_image} alt="" loading="lazy" referrerpolicy="no-referrer">` : E`<ha-icon .icon=${e.icon || "mdi:check-circle-outline"} aria-hidden="true"></ha-icon><span class="chore-icon-fallback" aria-hidden="true">✓</span>`;
	}
	choreCompleted(e, t, n) {
		return yt(e, t, n);
	}
	choreAssigneeIds(e) {
		return gt(e);
	}
	activeChorePersonId(e) {
		return _t(e) || gt(e)[0] || "";
	}
	choreVisibleForPerson(e, t) {
		return vt(e, t);
	}
	choreOwn(e) {
		let t = e.rotate ? [this.activeChorePersonId(e)] : this.choreAssigneeIds(e);
		return this.me && (t.includes(this.me.id) || [this.me.id, this._hass?.user?.id].includes(e.creator_id));
	}
	choreCanComplete(e) {
		return this.can("complete_any_chore") || this.can("complete_own_chores") && this.choreOwn(e);
	}
	statusLabel(e) {
		let t = {
			active: ["Active", "Actief"],
			upcoming: ["Coming up", "Binnenkort"],
			late: ["Late", "Te laat"],
			retry: ["You're late, but you get another shot", "Je bent te laat, maar je mag nog een keertje"],
			expired: ["Expired", "Vervallen"],
			done: ["Done ✓", "Afgevinkt"]
		};
		return this.s(...t[e] || t.active);
	}
	personPointsTotal(e) {
		return (this.data.chores.completions || []).filter((t) => t.person_id === e).reduce((e, t) => e + Number(t.points || 0), 0);
	}
	personCoinTotal(e) {
		let t = Math.max(0, this.personPointsTotal(e));
		return Math.floor(t / 5);
	}
	personRemainingPoints(e) {
		return Math.max(0, this.personPointsTotal(e)) % 5;
	}
	playApplause(e) {
		if (this.settingsData.chore_completion_sound_enabled === !1) return;
		let t = String(this.settingsData.chore_completion_sound_data || "").trim();
		if (t) try {
			let e = new Audio(t);
			e.currentTime = 0, e.play().catch(() => {});
			return;
		} catch {}
		try {
			let t = window.AudioContext || window.webkitAudioContext;
			if (!t) return;
			let n = new t(), r = e ? 3.2 : 2.4, i = n.createGain();
			i.gain.value = .6, i.connect(n.destination);
			let a = (e) => {
				let t = n.createBuffer(1, Math.ceil(n.sampleRate * e), n.sampleRate), r = t.getChannelData(0);
				for (let e = 0; e < r.length; e++) r[e] = Math.random() * 2 - 1;
				return t;
			}, o = a(.06);
			for (let e = 0; e < r - .3; e += .04 + Math.random() * .07) {
				let t = n.createBufferSource();
				t.buffer = o;
				let a = n.createBiquadFilter();
				a.type = "bandpass", a.frequency.value = 900 + Math.random() * 1600, a.Q.value = 1.2;
				let s = n.createGain(), c = n.currentTime + e, l = (.1 + Math.random() * .25) * Math.min(1, (r - e) / .8);
				s.gain.setValueAtTime(l, c), s.gain.exponentialRampToValueAtTime(.001, c + .055), t.connect(a), a.connect(s), s.connect(i), t.start(c);
			}
			let s = n.createBufferSource();
			s.buffer = a(r);
			let c = n.createBiquadFilter();
			c.type = "bandpass", c.frequency.value = 500, c.Q.value = .6;
			let l = n.createGain();
			l.gain.setValueAtTime(1e-4, n.currentTime), l.gain.exponentialRampToValueAtTime(.18, n.currentTime + .35), l.gain.setValueAtTime(.18, n.currentTime + r - .8), l.gain.exponentialRampToValueAtTime(.001, n.currentTime + r), s.connect(c), c.connect(l), l.connect(i), s.start();
			let u = e ? 4 : 2;
			for (let e = 0; e < u; e++) {
				let t = n.createOscillator();
				t.type = "triangle";
				let r = n.currentTime + .2 + e * .55 + Math.random() * .2;
				t.frequency.setValueAtTime(320 + Math.random() * 120, r), t.frequency.exponentialRampToValueAtTime(640 + Math.random() * 160, r + .25), t.frequency.exponentialRampToValueAtTime(260, r + .55);
				let a = n.createGain();
				a.gain.setValueAtTime(1e-4, r), a.gain.exponentialRampToValueAtTime(.09, r + .1), a.gain.exponentialRampToValueAtTime(.001, r + .55), t.connect(a), a.connect(i), t.start(r), t.stop(r + .6);
			}
			setTimeout(() => {
				n.close().catch(() => {});
			}, (r + .3) * 1e3);
		} catch {}
	}
	triggerCelebration(e, t, n) {
		let r = t + Math.max(0, Number(n || 0)), i = Math.floor(Math.max(0, r) / 5) > Math.floor(Math.max(0, t) / 5);
		this.celebrate = !0, this.coinCelebration = !1, this.pointsCelebration = void 0, this.playApplause(i);
		let a = 2200, o = i ? 2600 : 0;
		setTimeout(() => {
			this.celebrate = !1, i && (this.coinCelebration = !0, setTimeout(() => {
				this.coinCelebration = !1;
			}, o));
		}, a), setTimeout(() => {
			this.pointsCelebration = {
				personId: e,
				from: t,
				to: r,
				progress: 0
			};
			let n = performance.now(), i = (e) => {
				let t = Math.min(1, (e - n) / 1500);
				this.pointsCelebration &&= {
					...this.pointsCelebration,
					progress: t
				}, t < 1 ? requestAnimationFrame(i) : setTimeout(() => {
					this.pointsCelebration = void 0;
				}, 200);
			};
			requestAnimationFrame(i);
		}, a + o);
	}
	async performCompletion(e, t) {
		let n = t ? this.personPointsTotal(t) : 0;
		await this.action(() => this._hass.callWS({
			type: "family_organizer/complete_chore",
			chore_id: e.id,
			...t ? { person_id: t } : {}
		}), this.x("Chore completed. Thank you!")) && t && this.triggerCelebration(t, n, Number(e.points || 0));
	}
	completeChore(e, t, n) {
		if (n) {
			this.pendingFreeCompletion = { chore: e };
			return;
		}
		this.performCompletion(e, t || this.me?.id || "");
	}
	chooseFreeCompletion(e) {
		let t = this.pendingFreeCompletion;
		this.pendingFreeCompletion = void 0, t && this.performCompletion(t.chore, e);
	}
	toggleChoresManage() {
		let e = !this.choresManageOpen;
		this.choresManageOpen = e, e || this.lockPin();
	}
	async undoChore(e, t) {
		await this.action(() => this._hass.callWS({
			type: "family_organizer/uncomplete_chore",
			chore_id: e.id,
			day: t
		}), this.s("Undone", "Ongedaan gemaakt"));
	}
	choresPaused() {
		return !!this.settingsData.chores_paused;
	}
	async toggleChoresPaused() {
		await this.action(() => this._hass.callWS({
			type: "family_organizer/settings",
			settings: { chores_paused: !this.choresPaused() }
		}), this.s("Updated", "Bijgewerkt"));
	}
	choreTile(e, t, n, r, i) {
		let a = this.choreCompleted(e, r, n), o = xt(e, r, /* @__PURE__ */ new Date(), this.settingsData.chore_dayparts || bt, !!a), s = i ? this.can("manage_chores") || this.can("complete_own_chores") || this.can("complete_any_chore") : this.choreCanComplete(e);
		return E`<article class=${`task-tile ${e.schedule && e.schedule !== "once" ? "tile-routine" : "tile-task"} ${o === "active" || o === "retry" ? "is-available" : ""} status-${o}`}>
      <span class="task-icon" aria-hidden="true">${this.choreIcon(e)}</span>
      <div class="task-main">
        <strong class="task-title">${e.title || this.s("Untitled task", "Naamloos taakje")}</strong>
        <span class="task-meta">${Number(e.points || 0)} ${this.x("pts")} · ${this.statusLabel(o)}</span>
      </div>
      ${o === "done" ? E`<button class="icon-button task-action" title=${this.s("Undo", "Ongedaan maken")} @click=${() => void this.undoChore(e, r)}>↺</button>` : E`<button class="icon-button task-action" ?disabled=${!s || this.saving || ["upcoming", "expired"].includes(o)} title=${this.s("Check off", "Afvinken")} @click=${() => this.completeChore(e, t || this.me?.id || "", i)}>○</button>`}
    </article>`;
	}
	personChoreCard(e, t, n, r) {
		let i = t.filter((t) => this.choreVisibleForPerson(t, e.id)).filter((e) => !this.choreCompleted(e, r, n)), a = i.filter((e) => !e.schedule || e.schedule === "once"), o = i.filter((e) => e.schedule && e.schedule !== "once"), s = this.personRemainingPoints(e.id), c = this.personCoinTotal(e.id);
		return E`<article class="surface person-task-card">
      <header class="person-task-header">${this.avatar(e.id)}<div class="row-copy"><strong>${e.name}</strong></div><div class="points-stack"><span class="points-badge">🏆 ${s}</span><span class="coin-badge">🪙 ${c}</span></div></header>
      <div class="task-group"><span class="group-title">${this.s("Taakjes", "Taakjes")} (${a.length})</span>
        <div class="task-list">${a.length ? a.map((t) => this.choreTile(t, e.id, n, r, !1)) : E`<p class="muted task-empty">${this.s("No active chores", "Geen actieve taakjes")}</p>`}</div>
      </div>
      <div class="task-group"><span class="group-title">${this.s("Routines", "Routines")} (${o.length})</span>
        <div class="task-list">${o.length ? o.map((t) => this.choreTile(t, e.id, n, r, !1)) : E`<p class="muted task-empty">${this.s("No active routines", "Geen actieve routines")}</p>`}</div>
      </div>
    </article>`;
	}
	freeChoreCard(e, t, n) {
		let r = e.filter((e) => e.is_free).filter((e) => !this.choreCompleted(e, n, t)), i = r.filter((e) => !e.schedule || e.schedule === "once"), a = r.filter((e) => e.schedule && e.schedule !== "once");
		return E`<article class="surface person-task-card free-task-card">
      <header class="person-task-header"><span class="free-icon" aria-hidden="true">✋</span><div class="row-copy"><strong>${this.s("Vrij op te pakken taakjes", "Vrij op te pakken taakjes")}</strong></div></header>
      <div class="task-group"><span class="group-title">${this.s("Taakjes", "Taakjes")} (${i.length})</span>
        <div class="task-list">${i.length ? i.map((e) => this.choreTile(e, void 0, t, n, !0)) : E`<p class="muted task-empty">${this.s("No free chores", "Geen vrije taakjes")}</p>`}</div>
      </div>
      <div class="task-group"><span class="group-title">${this.s("Routines", "Routines")} (${a.length})</span>
        <div class="task-list">${a.length ? a.map((e) => this.choreTile(e, void 0, t, n, !0)) : E`<p class="muted task-empty">${this.s("No free routines", "Geen vrije routines")}</p>`}</div>
      </div>
    </article>`;
	}
	toggleTreasuryManage() {
		let e = !this.treasuryManageOpen;
		this.treasuryManageOpen = e, e || this.lockPin();
	}
	async verifyTreasuryPin(e) {
		if (e.preventDefault(), !this._hass || !this.choresPinPersonId) return;
		let t = e.currentTarget, n = String(new FormData(t).get("pin") || "").trim();
		if (!/^\d{4,8}$/.test(n)) {
			this.error = this.tm("Enter a 4 to 8 digit PIN.");
			return;
		}
		this.error = "", this.saving = !0;
		try {
			let e = this.people.find((e) => e.id === this.choresPinPersonId);
			if (!e || !["parent", "parent_admin"].includes(e.role)) {
				this.error = this.s("Choose a parent or family administrator.", "Kies een ouder of gezinsbeheerder.");
				return;
			}
			if (await this._hass.callWS({
				type: "family_organizer/verify_pin",
				person_id: this.choresPinPersonId,
				pin: n
			}), this.treasuryManageUnlocked = !0, !this.isConnected || this.page !== "treasury" || !this.treasuryManageOpen) {
				this.lockPin();
				return;
			}
			localStorage.setItem("family-organizer-chores-person-id", this.choresPinPersonId);
		} catch (e) {
			this.error = this.message(e);
		} finally {
			this.saving = !1;
		}
	}
	async buyReward(e) {
		if (!this.treasuryPersonId) {
			this.notice = this.s("Choose a family member first.", "Kies eerst een familielid.");
			return;
		}
		let t = this.person(this.treasuryPersonId), n = Math.max(0, Number(e.coins) || 0);
		if (this.personCoinTotal(this.treasuryPersonId) < n) {
			this.error = this.s("Not enough coins for this prize yet.", "Nog niet genoeg muntjes voor deze prijs.");
			return;
		}
		window.confirm(this.s(`Buy "${e.name}" for ${n} coins for ${t?.name || ""}?`, `"${e.name}" kopen voor ${n} muntjes voor ${t?.name || ""}?`)) && await this.action(() => this._hass.callWS({
			type: "family_organizer/buy_reward",
			reward_id: e.id,
			person_id: this.treasuryPersonId
		}), this.s("Prize bought! Enjoy!", "Prijs gekocht! Veel plezier!"), !1);
	}
	rewardCoins(e) {
		let t = Math.max(0, Number(e.coins) || 0), n = this.treasuryPersonId ? Math.min(t, Math.max(0, this.personCoinTotal(this.treasuryPersonId))) : 0;
		return E`<div class="reward-coins" aria-label=${`${t} ${this.s("coins", "muntjes")}`}>${Array.from({ length: t }, (e, t) => E`<span class=${t < n ? "reward-coin owned" : "reward-coin missing"} aria-hidden="true">🪙</span>`)}</div>`;
	}
	treasury() {
		let e = [...this.data.chores.rewards || []].sort((e, t) => (Number(e.coins) || 0) - (Number(t.coins) || 0) || `${e.name || ""}`.localeCompare(`${t.name || ""}`)), t = this.treasuryPersonId, n = t ? this.personCoinTotal(t) : 0;
		return E`<section class="treasury">
      <div class="section-toolbar tasks-toolbar"><div><span class="eyebrow">${this.s("TREASURE ROOM", "SCHATKAMER")}</span><h2>${this.titleIcon("mdi:treasure-chest", "var(--amber)")}${this.s("Treasure Room", "Schatkamer")}</h2></div>
        <div class="toolbar-actions">
          <button class="icon-button manage-toggle" @click=${() => this.toggleTreasuryManage()}>${this.s("Manage", "Beheer")}</button>
        </div>
      </div>
      ${this.treasuryManageOpen ? E`<section class="surface chores-manage-panel">
        ${this.treasuryManageAllowed ? E`<div class="manage-actions">
            ${this.addButton(this.s("New prize", "Nieuwe prijs"), "reward", !0)}
          </div>
          <div class="manage-existing">
            <h3>${this.s("Existing prizes", "Bestaande prijzen")}</h3>
            ${e.length ? E`<div class="manage-list">${e.map((e) => E`<article class="manage-item"><div class="row-copy"><strong>${e.name || this.s("Untitled prize", "Naamloze prijs")}</strong><small class="muted">${Number(e.coins) || 0} ${this.s("coins", "muntjes")}</small></div><div class="manage-item-actions"><button class="icon-button" aria-label=${`${this.x("Edit")} ${e.name || ""}`} @click=${() => this.openEditor("reward", e)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${e.name || ""}`} @click=${() => this.confirmDelete("chores", e, "rewards")}>×</button></div></article>`)}</div>` : E`<p class="muted">${this.s("No prizes yet.", "Nog geen prijzen.")}</p>`}
          </div>` : E`${(() => {
			let e = this.choresAdmins();
			return e.length ? E`<form class="manage-pin-form" @submit=${(e) => void this.verifyTreasuryPin(e)}>
            <label>${this.t("family_member")}<select name="person" @change=${(e) => this.switchChoresPinPerson(e.target.value)}>${e.map((e) => E`<option value=${e.id} ?selected=${e.id === this.choresPinPersonId}>${e.name}</option>`)}</select></label>
            <label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8"></label>
            <button class="primary" type="submit" ?disabled=${this.saving}>${this.s("Unlock management", "Beheer ontgrendelen")}</button>
          </form>` : E`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`;
		})()}`}
      </section>` : O}
      <div class="treasury-people">
        <div class="person-day-strip-avatars">${this.people.map((e) => E`<button class=${t === e.id ? "person-pick active" : "person-pick"} style=${`--person-color:${this.color(e.color)}`} aria-pressed=${t === e.id} title=${e.name} @click=${() => {
			this.treasuryPersonId = t === e.id ? "" : e.id;
		}}>${this.avatar(e.id)}</button>`)}</div>
        ${t ? E`<p class="treasury-balance">${this.person(t)?.name || ""}: <strong>${n}</strong> ${this.s("coins", "muntjes")}</p>` : E`<p class="muted">${this.s("Pick a family member to see how close they are to each prize.", "Kies een familielid om te zien hoe dichtbij elke prijs is.")}</p>`}
      </div>
      ${e.length ? E`<div class="treasury-grid">${e.map((e) => {
			let r = Math.max(0, Number(e.coins) || 0), i = !!t && n >= r;
			return E`<article class=${i ? "reward-tile affordable" : "reward-tile"}>
          <h3 class="reward-name">${e.name || this.s("Prize", "Prijs")}</h3>
          <div class="reward-image">${e.image ? E`<img src=${e.image} alt=${e.name || ""} loading="lazy" referrerpolicy="no-referrer">` : E`<span class="reward-placeholder" aria-hidden="true">🏆</span>`}</div>
          ${this.rewardCoins(e)}
          <button class="primary reward-buy" ?disabled=${!t || !i || this.saving} @click=${() => void this.buyReward(e)}>${i ? this.s("Buy", "Kopen") : this.s(`${r} coins`, `${r} muntjes`)}</button>
        </article>`;
		})}</div>` : this.empty(this.s("No prizes yet", "Nog geen prijzen"), this.s("Add prizes through the manage button above.", "Voeg prijzen toe met de knop Beheer hierboven."))}
    </section>`;
	}
	chores() {
		let e = this.data.chores.items || [], t = this.data.chores.completions || [], n = F(/* @__PURE__ */ new Date()), r = e.filter((e) => ht(e, n, this.choresPaused()));
		return E`<section class="tasks-routines">
      <div class="section-toolbar tasks-toolbar"><div><span class="eyebrow">${this.x("TAAKJES & ROUTINES")}</span><h2>${this.titleIcon("mdi:checkbox-marked-circle-plus-outline", "var(--green)")}${this.s("Taakjes & Routines", "Taakjes & Routines")}</h2></div>
        <div class="toolbar-actions">
          <button class="icon-button manage-toggle" @click=${() => this.toggleChoresManage()}>${this.s("Manage", "Beheer")}</button>
          <button class="icon-button pause-toggle" title=${this.choresPaused() ? this.s("Resume routines", "Routines hervatten") : this.s("Pause routines", "Routines pauzeren")} ?disabled=${!this.can("manage_chores")} @click=${() => void this.toggleChoresPaused()}>${this.choresPaused() ? "▶" : "⏸"}</button>
        </div>
      </div>
      ${this.choresManageOpen ? E`<section class="surface chores-manage-panel">
        ${this.choresManageAllowed ? E`${(() => {
			let t = [...e].sort((e, t) => `${e.title || ""}`.localeCompare(`${t.title || ""}`)), n = (e) => {
				let t = e.assignee_ids || (e.assignee_id ? [e.assignee_id] : []);
				return e.is_free || !t.length ? this.s("Vrij op te pakken", "Vrij op te pakken") : t.map((e) => this.person(e)?.name || this.x("Family member")).join(", ");
			};
			return E`<div class="manage-actions">
            ${this.addButton("New chore", "chore", !0)}
            ${this.addButton(this.s("Adjust points", "Punten aanpassen"), "points", !0)}
          </div>
          <div class="manage-existing">
            <h3>${this.s("Existing tasks & routines", "Bestaande taakjes en routines")}</h3>
            ${t.length ? E`<div class="manage-list">${t.map((e) => E`<article class="manage-item ${e.schedule && e.schedule !== "once" ? "routine" : "task"}"><div class="row-copy"><strong>${e.title || this.s("Untitled task", "Naamloos taakje")}</strong><small class="muted">${e.schedule && e.schedule !== "once" ? this.s("Routine", "Routine") : this.s("Task", "Taakje")} · ${n(e)}</small></div><div class="manage-item-actions"><button class="icon-button" aria-label=${`${this.x("Edit")} ${e.title || this.s("task", "taakje")}`} @click=${() => this.openEditor("chore", e)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${e.title || this.s("task", "taakje")}`} @click=${() => this.confirmDelete("chores", e)}>×</button></div></article>`)}</div>` : E`<p class="muted">${this.s("No tasks or routines yet.", "Nog geen taakjes of routines.")}</p>`}
          </div>`;
		})()}` : E`${(() => {
			let e = this.choresAdmins();
			return e.length ? E`<form class="manage-pin-form" @submit=${(e) => void this.verifyChoresPin(e)}>
            <label>${this.t("family_member")}<select name="person" @change=${(e) => this.switchChoresPinPerson(e.target.value)}>${e.map((e) => E`<option value=${e.id} ?selected=${e.id === this.choresPinPersonId}>${e.name}</option>`)}</select></label>
            <label>${this.t("pin")}<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" minlength="4" maxlength="8"></label>
            <button class="primary" type="submit" ?disabled=${this.saving}>${this.s("Unlock management", "Beheer ontgrendelen")}</button>
          </form>` : E`<p class="muted">${this.s("No parent/admin profile is available yet.", "Er is nog geen ouder/beheerder-profiel beschikbaar.")}</p>`;
		})()}`}
      </section>` : O}
      ${this.choresPaused() ? E`<div class="banner paused-banner">${this.s("All routines paused", "Alle routines gepauzeerd")}</div>` : O}
      <div class="person-task-grid">
        ${this.people.map((e) => this.personChoreCard(e, r, t, n))}
        ${this.freeChoreCard(r, t, n)}
      </div>
      <div class="surface history"><div class="surface-heading"><div><span class="eyebrow">${this.x("EVERY CONTRIBUTION COUNTS")}</span><h2>${this.titleIcon("mdi:history", "var(--blue)")}${this.x("Recent activity")}</h2></div></div>${t.length ? [...t].sort((e, t) => t.completed_at.localeCompare(e.completed_at)).slice(0, 30).map((t) => E`<div class="compact-row">${this.avatar(t.person_id)}<span class="row-copy"><strong>${this.person(t.person_id)?.name || this.x("Family member")}</strong><span class="muted">${t.note || e.find((e) => e.id === t.chore_id)?.title || (t.adjustment ? this.x("Manual adjustment") : this.x("Completed chore"))}</span></span></div>`) : this.empty("Nothing yet", "Completions will show up here.")}</div>
      ${this.celebrate ? E`<div class="confetti-overlay" aria-hidden="true">${Array.from({ length: 26 }, (e, t) => {
			let n = [
				"🎉",
				"🎊",
				"✨",
				"🎈",
				"🎀"
			], r = t % 3 == 0, i = t * 37 % 100, a = t * 53 % 90 / 100, o = 1.6 + t * 29 % 80 / 100;
			return r ? E`<span class="streamer-piece" style=${`left:${i}%;animation-delay:${a}s;animation-duration:${o}s;background:${[
				"#f3ab66",
				"#ce7238",
				"#7cb686",
				"#6d9bd1",
				"#d16d9b"
			][t % 5]}`}></span>` : E`<span class="confetti-piece" style=${`left:${i}%;animation-delay:${a}s;animation-duration:${o}s`}>${n[t % n.length]}</span>`;
		})}</div>` : O}
      ${this.coinCelebration ? E`<div class="coin-overlay" aria-hidden="true">${Array.from({ length: 14 }, (e, t) => E`<span class="coin-rain-piece" style=${`left:${t * 41 % 100}%;animation-delay:${t * 67 % 100 / 100}s;animation-duration:${1.4 + t * 31 % 70 / 100}s`}>🪙</span>`)}<span class="coin-hero">🪙</span></div>` : O}
      ${this.pointsCelebration ? E`<div class="points-runup"><div class="points-runup-person">${this.avatar(this.pointsCelebration.personId)}<strong>${this.person(this.pointsCelebration.personId)?.name || this.x("Family member")}</strong></div><div class="points-runup-track"><div class="points-runup-fill" style=${`width:${Math.round(this.pointsCelebration.progress * 100)}%`}></div></div><div class="points-runup-values"><span>${Math.round(this.pointsCelebration.from + (this.pointsCelebration.to - this.pointsCelebration.from) * this.pointsCelebration.progress)}</span><small>${this.s("total points", "totaal punten")}</small></div></div>` : O}
      ${this.pendingFreeCompletion ? E`<dialog open class="editor-dialog picker-dialog"><header class="dialog-heading"><h2>${this.s("Who completed this?", "Wie heeft dit afgerond?")}</h2></header><div class="dialog-content face-picker">${this.people.map((e) => E`<button class="face-option" @click=${() => this.chooseFreeCompletion(e.id)}>${this.avatar(e.id)}<span>${e.name}</span></button>`)}<button @click=${() => {
			this.pendingFreeCompletion = void 0;
		}}>${this.t("cancel")}</button></div></dialog>` : O}
    </section>`;
	}
	recipes() {
		let e = this.data.recipes.items || [], t = this.data.recipes.categories || [];
		if (this.recipeBook) return this.recipeBookView(e, t);
		if (this.recipeId) {
			let t = e.find((e) => e.id === this.recipeId);
			return t ? this.recipeDetail(t) : E`${this.recipeBackButton()}${this.empty(this.t("recipe_not_found"), this.t("recipe_missing_access"))}`;
		}
		let n = !!(this.recipeSearch || this.recipeCategory), r = n ? e.filter((e) => (!this.recipeCategory || (e.category_ids || []).includes(this.recipeCategory)) && `${e.title} ${(e.tags || []).join(" ")}`.toLowerCase().includes(this.recipeSearch.toLowerCase())) : ft(e), i = n ? 0 : e.length - r.length, a = (e, t = !1) => E`<button class=${t ? "primary" : "book-button"} @click=${() => this.openRecipeBook()}><span aria-hidden="true">📖</span> ${e}</button>`;
		return E`<section>${this.mealPlanner()}<hr><div class="section-toolbar"><div><span class="eyebrow">${this.x("THE FAMILY COOKBOOK")}</span><h2>${this.titleIcon("mdi:book-open-variant", "var(--green)")}${this.x("Favorites, all in one place")}</h2></div><div class="toolbar-actions">${a(this.s("Recipe book", "Receptenboek"))}${this.can("manage_recipes") ? E`<button @click=${() => this.openEditor("recipe-import")}>${this.x("Import from web")}</button>` : O}${this.addButton("New recipe", "recipe", this.can("manage_recipes"))}</div></div><div class="recipe-toolbar"><label class="search-label"><span class="sr-only">${this.x("Search recipes or tags")}</span><input type="search" placeholder=${this.x("Search recipes or tags…")} .value=${this.recipeSearch} @input=${(e) => this.recipeSearch = e.target.value}></label><label>${this.x("Category")}<select .value=${this.recipeCategory} @change=${(e) => this.recipeCategory = e.target.value}><option value="">${this.x("All categories")}</option>${t.map((e) => E`<option value=${e.id}>${this.categoryPath(e)}</option>`)}</select></label>${this.can("manage_recipes") ? E`<button @click=${() => this.openEditor("categories")}>${this.x("Manage categories")}</button>` : O}</div>
      ${e.length ? E`<div class="recipe-list-heading"><h3>${n ? this.s("Search results", "Zoekresultaten") : this.s("Recently added", "Laatst toegevoegd")}</h3><span class="muted">${n ? `${r.length} ${this.s("found", "gevonden")}` : i > 0 ? `${this.s("The newest", "De nieuwste")} ${r.length} ${this.s("of", "van")} ${e.length} ${this.s("recipes", "recepten")}` : O}</span></div>` : O}
      <div class="recipe-grid">${r.length ? r.map((e) => this.recipeCard(e, t)) : this.empty(this.recipeSearch || this.recipeCategory ? "No recipes match" : "Start your family cookbook", "Save a favorite recipe, scale its servings and send ingredients to your lists.", this.addButton("Add a recipe", "recipe", this.can("manage_recipes")))}</div>
      ${i > 0 ? E`<div class="surface recipe-book-teaser"><div><h3>${this.s(`${i} more ${i === 1 ? "recipe" : "recipes"} in the recipe book`, `Nog ${i} ${i === 1 ? "recept" : "recepten"} in het receptenboek`)}</h3><p class="muted">${this.s("Leaf through the whole collection, chapter by chapter.", "Blader per categorie door de hele verzameling.")}</p></div>${a(this.s("Open the recipe book", "Receptenboek openen"), !0)}</div>` : O}</section>`;
	}
	recipeCard(e, t) {
		return E`<button class="recipe-card" @click=${() => this.navigate("recipes", e.id)}>${e.image ? E`<img src=${e.image} alt="" loading="lazy" referrerpolicy="no-referrer">` : E`<div class="recipe-placeholder" aria-hidden="true">♧<span>${this.x("FROM OUR KITCHEN")}</span></div>`}<div class="recipe-card-copy"><span class="eyebrow">${(e.category_ids || []).map((e) => t.find((t) => t.id === e)?.name).filter(Boolean).join(" · ") || this.x("Family favorite")}</span><h3>${e.title}</h3><p class="muted">${Number(e.prep_time || 0) + Number(e.cook_time || 0)} min · ${R(Number(e.servings || 4))} ${this.x("servings")}</p><div class="tags">${(e.tags || []).slice(0, 3).map((e) => E`<span>${e}</span>`)}</div></div></button>`;
	}
	recipeBackButton() {
		return this.recipeFromBook ? E`<button @click=${() => this.navigate("recipes", dt)}>← ${this.s("Recipe book", "Receptenboek")}</button>` : E`<button @click=${() => this.navigate("recipes")}>← ${this.t("all_recipes")}</button>`;
	}
	categoryPath(e) {
		let t = [e.name], n = /* @__PURE__ */ new Set([e.id]), r = e.parent_id;
		for (; r && !n.has(r);) {
			n.add(r);
			let e = (this.data.recipes.categories || []).find((e) => e.id === r);
			if (!e) break;
			t.unshift(e.name), r = e.parent_id;
		}
		return t.join(" / ");
	}
	openRecipeBook() {
		this.bookPage = 0, this.navigate("recipes", dt), this.updateComplete.then(() => this.renderRoot.querySelector(".book")?.focus({ preventScroll: !0 }));
	}
	turnBook(e) {
		let t = Math.min(this.bookPage, this.bookPageCount - 1);
		this.openBookPage(this.bookSingle ? t + e : (Math.floor(t / 2) + e) * 2);
	}
	openBookPage(e) {
		let t = Math.min(this.bookPage, this.bookPageCount - 1), n = Math.max(0, Math.min(this.bookPageCount - 1, e));
		(this.bookSingle ? n === t : Math.floor(n / 2) === Math.floor(t / 2)) || (this.bookTurn = n > t ? "next" : "prev", this.bookPage = n, this.updateComplete.then(() => {
			let e = this.renderRoot.querySelector(".book");
			e && (this.renderRoot.activeElement || e.focus({ preventScroll: !0 }), e.closest(".recipe-book").getBoundingClientRect().top < 0 && e.closest(".recipe-book").scrollIntoView({ block: "start" }));
		}));
	}
	bookKey(e) {
		if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		let t = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
		t && (e.preventDefault(), this.turnBook(t));
	}
	recipeBookView(e, t) {
		let n = E`<button @click=${() => this.navigate("recipes")}>← ${this.s("Back to recipes", "Terug naar recepten")}</button>`;
		if (!e.length) return E`<section class="recipe-book"><div class="section-toolbar">${n}</div>${this.empty("Start your family cookbook", "Save a favorite recipe, scale its servings and send ingredients to your lists.", this.addButton("Add a recipe", "recipe", this.can("manage_recipes")))}</section>`;
		let r = pt(e, t).map((e) => ({
			...e,
			title: e.id ? e.title : t.length ? this.s("Other recipes", "Overige recepten") : this.s("All recipes", "Alle recepten")
		})), i = [{ kind: "cover" }], a = [];
		r.forEach((e, t) => {
			a.push(i.length), i.push({
				kind: "chapter",
				chapter: e,
				number: t + 1,
				start: i.length + 1
			}), e.recipes.forEach((t) => i.push({
				kind: "recipe",
				chapter: e,
				recipe: t
			}));
		});
		let o = i.length * 2, s = this.bookSingle;
		this.bookPageCount = o;
		let c = Math.min(this.bookPage, o - 1), l = Math.floor(c / 2), u = i[l], d = (e) => `${e} ${e === 1 ? this.s("recipe", "recept") : this.s("recipes", "recepten")}`, f = (e, t, n = "") => E`<li><button class="book-index-entry" @click=${() => this.openBookPage(t * 2)}><span class="book-index-title">${e}${n ? E`<small class="muted">${n}</small>` : O}</span><span class="book-index-dots" aria-hidden="true"></span><span class="muted"><span class="sr-only">${this.s("page", "pagina")} </span>${t * 2 + 1}</span></button></li>`, p, m, h = "";
		if (u.kind === "cover") h = "book-cover", p = E`<span class="book-cover-symbol" aria-hidden="true">♧</span><span class="eyebrow">${this.x("THE FAMILY COOKBOOK")}</span><h2>${this.s("Recipe book", "Receptenboek")}</h2><p>${d(e.length)} · ${r.length} ${r.length === 1 ? this.s("chapter", "hoofdstuk") : this.s("chapters", "hoofdstukken")}</p>`, m = E`<span class="eyebrow">${this.s("Contents", "Inhoud")}</span><h3>${this.s("Chapters", "Hoofdstukken")}</h3><ol class="book-index">${r.map((e, t) => f(e.title, a[t], d(e.recipes.length)))}</ol>`;
		else if (u.kind === "chapter") h = "book-chapter", p = E`<span class="eyebrow">${this.s("Chapter", "Hoofdstuk")} ${u.number}</span><h2>${u.chapter.title}</h2><p class="muted">${d(u.chapter.recipes.length)}</p>`, m = E`<span class="eyebrow">${this.s("In this chapter", "In dit hoofdstuk")}</span><h3>${u.chapter.title}</h3><ol class="book-index">${u.chapter.recipes.map((e, t) => f(e.title, u.start + t, `${Number(e.prep_time || 0) + Number(e.cook_time || 0)} min`))}</ol>`;
		else {
			let e = u.recipe, t = e.steps || e.instructions || [];
			p = E`${e.image ? E`<img class="book-photo" src=${e.image} alt="" loading="lazy" referrerpolicy="no-referrer">` : O}<span class="eyebrow">${u.chapter.title}</span><h2>${e.title}</h2><p class="muted">${this.x("Prep")} ${e.prep_time || 0} min · ${this.x("Cook")} ${e.cook_time || 0} min · ${R(Number(e.servings || 4))} ${this.x("servings")}</p>${(e.tags || []).length ? E`<div class="tags">${e.tags.map((e) => E`<span>${e}</span>`)}</div>` : O}<h3>${this.x("Ingredients")}</h3><ul class="book-ingredients">${(e.ingredients || []).map((e) => E`<li>${this.ingredientParts(e)}</li>`)}</ul>`, m = E`<span class="eyebrow">${this.x("LET’S MAKE SOMETHING GOOD")}</span><h3>${this.x("Method")}</h3>${t.length ? E`<ol class="book-steps">${t.map((e) => E`<li>${e}</li>`)}</ol>` : E`<p class="muted">${this.s("No method written down yet.", "Nog geen bereidingswijze genoteerd.")}</p>`}<div class="book-open"><button @click=${() => {
				this.navigate("recipes", e.id), this.recipeFromBook = !0;
			}}>${this.s("Open recipe", "Recept openen")} →</button><span class="muted">${this.s("Scale servings, shop the ingredients or edit.", "Porties aanpassen, boodschappen doen of bewerken.")}</span></div>`;
		}
		let g = (e, t, n) => E`<article class=${`book-page ${e} ${e === "left" ? h : ""}`}><div class="book-page-body">${t}</div>${e === "left" && h === "book-cover" ? O : E`<footer class="book-page-number"><span class="sr-only">${this.s("Page", "Pagina")} </span>${n}</footer>`}</article>`, _ = s ? c === 0 : l === 0, ee = s ? c === o - 1 : l === i.length - 1, v = `${this.s("Page", "Pagina")} ${s ? c + 1 : `${l * 2 + 1}–${l * 2 + 2}`} ${this.s("of", "van")} ${o}`, te = +!!s, y = (e) => E`<nav class=${`book-nav ${e ? "" : "bottom"}`} aria-label=${e ? this.s("Recipe book pages", "Pagina’s van het receptenboek") : this.s("Recipe book pages, bottom", "Pagina’s van het receptenboek, onderaan")}><button ?disabled=${_} @click=${() => this.turnBook(-1)}>← ${this.s("Previous", "Vorige")}</button><span class="book-position" aria-live=${e ? "polite" : O}>${v}</span><button ?disabled=${ee} @click=${() => this.turnBook(1)}>${this.s("Next", "Volgende")} →</button></nav>`;
		return E`<section class="recipe-book" @keydown=${(e) => this.bookKey(e)}>
      <div class="section-toolbar"><div class="toolbar-actions">${n}<button ?disabled=${s ? c === te : l === 0} @click=${() => this.openBookPage(te)}>${this.s("Contents", "Inhoud")}</button></div>${y(!0)}</div>
      <div class=${`book ${s ? "single" : ""}`} tabindex="0" role="group" aria-label=${this.s("Recipe book. Use the left and right arrow keys or swipe to turn the page.", "Receptenboek. Gebruik de pijltjestoetsen links en rechts of veeg om te bladeren.")} @touchstart=${this.bookTouchStart} @touchend=${this.bookTouchEnd}>
        ${Qe(s ? `page-${c}` : `spread-${l}`, E`<div class=${`book-spread ${this.bookTurn ? `turn-${this.bookTurn}` : ""}`}>${s ? c % 2 ? g("right", m, c + 1) : g("left", p, c + 1) : E`${g("left", p, l * 2 + 1)}${g("right", m, l * 2 + 2)}`}</div>`)}
      </div>
      ${y(!1)}
    </section>`;
	}
	ingredientParts(e, t = 1) {
		let n = Qn(e, this.settingsData.recipe_unit_system || "metric");
		return E`<span class="ingredient-parts"><strong>${R(Number(n.amount ?? 0) * t)}</strong><span>${n.unit || ""}</span><span>${n.name}</span></span>`;
	}
	recipeDetail(e) {
		let t = this.servings[e.id] ?? (Number(e.servings) || 4), n = Number(e.servings) || 1, r = e.ingredients || [], i = this.selectedIngredients[e.id] || new Set(r.map((e, t) => t)), a = this.data.groceries.lists || [];
		return E`<section><div class="section-toolbar">${this.recipeBackButton()}<div class="toolbar-actions">${this.can("manage_recipes") ? E`<button @click=${() => this.openEditor("recipe", e)}>${this.x("Edit recipe")}</button><button class="danger" @click=${() => this.confirmDelete("recipes", e)}>${this.t("delete")}</button>` : O}</div></div>
      <div class="recipe-hero">${e.image ? E`<img src=${e.image} alt=${e.title} referrerpolicy="no-referrer">` : E`<div class="recipe-hero-art" aria-hidden="true">♧</div>`}<div><span class="eyebrow">${this.x("FROM THE FAMILY COOKBOOK")}</span><h2>${e.title}</h2><div class="tags">${(e.tags || []).map((e) => E`<span>${e}</span>`)}</div><p class="muted">${this.x("Prep")} ${e.prep_time || 0} min · ${this.x("Cook")} ${e.cook_time || 0} min</p>${this.addButton("Plan this meal", "meal", this.can("manage_meal_plan"), {
			day: this.selectedDay,
			slot: (this.settingsData.meal_slots || ["dinner"])[0],
			recipe_id: e.id,
			title: e.title,
			servings: t
		})}</div></div>
      <div class="recipe-detail-grid"><div class="surface ingredient-panel"><div class="surface-heading"><h3>${this.x("Ingredients")}</h3><div class="serving-control"><button aria-label=${this.x("Decrease servings")} ?disabled=${t <= 1} @click=${() => this.servings = {
			...this.servings,
			[e.id]: Math.max(1, t - 1)
		}}>−</button><label><span class="sr-only">${this.x("Servings")}</span><input type="number" min="1" step="1" .value=${String(t)} @change=${(t) => {
			let n = Number(t.target.value);
			n > 0 && (this.servings = {
				...this.servings,
				[e.id]: n
			});
		}}></label><button aria-label=${this.x("Increase servings")} @click=${() => this.servings = {
			...this.servings,
			[e.id]: t + 1
		}}>+</button></div></div><p class="muted">${R(t)} ${this.x("servings")} · ${this.x("automatically scaled from")} ${n}</p><p class="muted">${this.x("Check ingredients to send to your grocery lists.")}</p>
        ${r.map((r, o) => E`<div class="ingredient-row"><label class="check"><input type="checkbox" .checked=${i.has(o)} @change=${() => {
			let t = new Set(i);
			t.has(o) ? t.delete(o) : t.add(o), this.selectedIngredients = {
				...this.selectedIngredients,
				[e.id]: t
			};
		}}>${this.ingredientParts(r, t / n)}</label><label><span class="sr-only">${this.x("List for")} ${r.name}</span><select .value=${this.routes[e.id]?.[String(o)] || this.listId} @change=${(t) => this.routes = {
			...this.routes,
			[e.id]: {
				...this.routes[e.id],
				[String(o)]: t.target.value
			}
		}}>${a.map((e) => E`<option value=${e.id}>${e.name}</option>`)}</select></label></div>`)}
        <button class="primary wide" ?disabled=${!this.can("manage_groceries") || !i.size || !a.length || this.saving} @click=${() => void this.action(() => this._hass.callWS({
			type: "family_organizer/recipe_to_groceries",
			recipe_id: e.id,
			servings: t,
			list_id: this.listId,
			selected: [...i].sort((e, t) => e - t),
			routes: this.routes[e.id] || {}
		}), `${i.size} ${this.x("ingredients sent to your grocery lists")}`)}>+ ${this.x("Add selected to groceries")}</button>
      </div><div class="surface method-panel"><span class="eyebrow">${this.x("LET’S MAKE SOMETHING GOOD")}</span><h3>${this.x("Method")}</h3><ol>${(e.steps || e.instructions || []).map((e) => E`<li>${e}</li>`)}</ol>${(e.steps || e.instructions || []).length ? O : E`<p class="muted">${this.x("No instructions yet. Edit this recipe to add the method.")}</p>`}</div></div></section>`;
	}
	today() {
		let e = this.selectedDay || F(/* @__PURE__ */ new Date()), t = this.people.some((e) => e.id === this.todayPersonId) ? this.todayPersonId : this.pinPersonId || this.me?.id || this.people[0]?.id || "", n = this.person(t), r = (e = []) => !t || !e.length || e.includes(t), i = this.previousPersonId(t), a = this.nextPersonId(t), o = z(Et(this.data.calendar.items || [], e, e), e).filter((e) => r(e.person_ids || []));
		(this.data.groceries.items || []).filter((e) => !e.checked && (!t || !e.assignee_id || e.assignee_id === t));
		let s = new Set((this.data.groceries.lists || []).filter((e) => e.list_type === "todo").map((e) => e.id)), c = (this.data.groceries.items || []).filter((e) => s.has(e.list_id) && !e.checked && (!t || !e.assignee_id || e.assignee_id === t)), l = (this.data.chores.items || []).filter((n) => {
			if (!ht(n, e)) return !1;
			if (n.is_free) return !0;
			if (n.rotate) {
				let e = this.activeChorePersonId(n);
				return !t || !e || e === t;
			}
			return r(this.choreAssigneeIds(n));
		}), u = this.data.chores.completions || [], d = n?.name || this.s("Family overview", "Gezinsoverzicht");
		return E`<section class="today-page person-day-page">
      <div class="today-member-strip person-day-strip">
        <div class="person-day-head"><span class="eyebrow">${this.s("Day for", "Dag voor")}</span><h3>${d}</h3></div>
        <div class="person-day-nav" role="group" aria-label=${this.s("Choose family member", "Kies familielid")}>
          <button class="icon-button" ?disabled=${!i} aria-label=${this.s("Previous family member", "Vorige familielid")} @click=${() => this.selectTodayPerson(i)}>‹</button>
          <div class="person-day-strip-avatars">${this.people.map((n) => E`<button class=${t === n.id ? "person-pick active" : "person-pick"} style=${`--person-color:${this.color(n.color)}`} aria-pressed=${t === n.id} title=${n.name} @click=${() => {
			this.selectTodayPerson(n.id), this.selectedDay = e;
		}}>${this.avatar(n.id)}</button>`)}</div>
          <button class="icon-button" ?disabled=${!a} aria-label=${this.s("Next family member", "Volgend familielid")} @click=${() => this.selectTodayPerson(a)}>›</button>
        </div>
      </div>
      <div class="today-grid person-day-grid">
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:calendar-month", "var(--pink)", this.pageName("calendar", "Calendar"), o.length, this.x("TODAY’S AGENDA"), this.x("Calendar"))}<button @click=${() => this.navigate("calendar")}>${this.x("Open calendar →")}</button></div>${o.length ? o.map((e) => E`<button class="agenda-event" style=${`--event-color:${this.eventColor(e)}`} @click=${() => this.openEditor("event-detail", e)}><span class="event-time">${e.all_day ? this.x("All day") : this.time(e.occurrence_start)}</span><strong>${e.title}</strong><span class="event-people">${(e.person_ids || []).map((e) => this.avatar(e))}</span></button>`) : E`<p class="muted">${this.x("Nothing scheduled today.")}</p>`}${this.addButton("Add an event", "event", this.canEvent(), { day: e })}</article>
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:clipboard-check-outline", "var(--amber)", this.s("To do", "Taken"), c.length, this.x("TO DO"), `${c.length} ${this.x("open")}`)}<button @click=${() => this.navigate("lists")}>${this.s("Lists →", "Lijstjes →")}</button></div>${c.slice(0, 6).map((e) => E`<label class="check compact-row"><input type="checkbox" ?disabled=${!this.can("manage_groceries") || this.saving} @change=${() => void this.action(() => this.mutate("groceries", {
			...e,
			checked: !0
		}), "Nice, one less thing")}><span class="row-copy"><strong>${e.name}</strong>${e.deadline ? E`<span class="muted">${this.x("Due")} ${this.date(e.deadline, {
			month: "short",
			day: "numeric"
		})}</span>` : O}</span>${e.assignee_id ? this.avatar(e.assignee_id) : O}</label>`)}${this.addButton("Add to-do", "grocery", this.can("manage_groceries"), {
			list_id: [...s][0] || this.listId,
			list_type: "todo"
		})}</article>
        <article class="surface"><div class="surface-heading">${this.todayHeading("mdi:checkbox-marked-circle-plus-outline", "var(--green)", this.s("Chores", "Klussen"), l.length, this.x("CHORES"), `${l.length} ${this.x("today")}`)}<button @click=${() => {
			this.selectedDay = e, this.navigate("chores");
		}}>${this.x("Chore board →")}</button></div>${l.map((t) => {
			let n = t.assignee_ids || [], r = n[(Number(t.rotation_index) || 0) % Math.max(1, n.length)], i = u.some((n) => n.chore_id === t.id && F(new Date(n.completed_at)) === e);
			return E`<div class=${`compact-row ${i ? "done" : ""}`}>${this.avatar(r)}<span class="row-copy"><strong>${t.title}</strong><span class="muted">${i ? this.x("Done ✓") : `${t.points} ${this.x("pts")}`}</span></span></div>`;
		})}${l.length ? O : E`<p class="muted">${this.x("No chores due today.")}</p>`}</article>
      </div></section>`;
	}
	get contacts() {
		return [...this.data.contacts?.items || []].sort((e, t) => String(e.name).localeCompare(String(t.name), this.locale));
	}
	contactLocation(e) {
		return [e.name, e.address].filter(Boolean).join(", ");
	}
	contactsPage() {
		let e = this.contactQuery.trim().toLowerCase(), t = this.can("manage_contacts"), n = this.contacts.filter((t) => !e || `${t.name} ${t.address} ${t.phone}`.toLowerCase().includes(e)), r = F(/* @__PURE__ */ new Date()), i = this.people, a = [...i, ...this.contacts].map((e) => ({
			person: e,
			next: lt(e.birthday, r)
		})).filter((e) => e.next).sort((e, t) => e.next.days - t.next.days);
		return E`<section><div class="section-toolbar"><div><h2>${this.titleIcon("mdi:account-multiple", "var(--blue)")}${this.s("Contacts", "Contacten")}</h2></div><div class="toolbar-actions">${this.contacts.length > 5 ? E`<label class="visually-hidden" for="contact-search">${this.s("Search contacts", "Contacten zoeken")}</label><input id="contact-search" type="search" placeholder=${this.s("Search…", "Zoeken…")} .value=${this.contactQuery} @input=${(e) => this.contactQuery = e.target.value}>` : O}${this.addButton(this.s("Add a contact", "Contact toevoegen"), "contact", t)}</div></div>
      <div class="birthday-grid">${n.map((e) => E`<article class="surface birthday-card" style="--person-color:var(--orange)">${this.titleIcon("mdi:account", "var(--blue)")}<div class="row-copy"><h3>${e.name}</h3>${e.address ? E`<p><a href=${`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(e.address)}`} target="_blank" rel="noopener noreferrer">${e.address}</a></p>` : O}${e.phone ? E`<p><a href=${`tel:${String(e.phone).replace(/[^\d+]/g, "")}`}>${e.phone}</a></p>` : O}${e.notes ? E`<p class="muted">${e.notes}</p>` : O}</div>${t ? E`<button class="icon-button" aria-label=${`${this.x("Edit")} ${e.name}`} @click=${() => this.openEditor("contact", e)}>✎</button><button class="icon-button danger" aria-label=${`${this.x("Delete")} ${e.name}`} @click=${() => this.confirmDelete("contacts", e)}>×</button>` : O}</article>`)}</div>
      ${n.length ? O : this.empty(e ? this.s("No contacts found", "Geen contacten gevonden") : this.s("No contacts yet", "Nog geen contacten"), this.s("Add family, friends, school or the doctor. You can then choose their address in an event.", "Voeg familie, vrienden, school of de huisarts toe. Hun adres kun je daarna bij een afspraak kiezen."))}
      <hr><div class="section-toolbar"><div><h2>${this.titleIcon("mdi:cake-variant", "var(--pink)")}${this.x("Upcoming birthdays")}</h2></div></div>
      <div class="birthday-grid">${a.map(({ person: e, next: t }) => {
			let n = i.includes(e), r = this.can(n ? "manage_people" : "manage_contacts");
			return E`<article class=${`surface birthday-card ${t.days === 0 ? "today" : ""}`} style=${`--person-color:${n ? this.color(e.color) : "var(--orange)"}`}>${n ? this.avatar(e.id) : O}<div class="row-copy"><h3>${e.name}</h3><p class="muted">${this.date(t.date, {
				weekday: "long",
				month: "long",
				day: "numeric"
			})}${t.age === void 0 ? "" : ` · ${this.x("turns")} ${t.age}`}</p></div><strong class="countdown">${t.days === 0 ? this.x("Today 🎉") : t.days === 1 ? this.x("Tomorrow") : `${t.days} ${this.x("days")}`}</strong>${r ? E`<button class="icon-button" aria-label=${`${this.x("Edit")} ${e.name}`} @click=${() => this.openEditor(n ? "person" : "contact", e)}>✎</button>` : O}</article>`;
		})}</div>
      ${a.length ? O : E`<p class="muted">${this.s("Fill in a birthday for a contact or family member to see it here.", "Vul bij een contact of familielid een verjaardag in om die hier te zien.")}</p>`}</section>`;
	}
	settings() {
		let e = this.settingsData;
		return E`<section>
      <div class="settings-intro"><span class="eyebrow">${this.languageCode === "nl" ? "JULLIE THUIS, JULLIE MANIER" : "YOUR HOME, YOUR WAY"}</span><h2>${this.titleIcon("mdi:cog", "var(--violet)")}${this.languageCode === "nl" ? "Een plek voor iedereen" : "A place for everyone"}</h2><p class="muted">${this.languageCode === "nl" ? "Koppel familieleden aan Home Assistant-gebruikers, kies kleuren en bepaal wie wat mag beheren." : "Link family members to Home Assistant users, choose their colors and set what they can manage."}</p></div>
      <div class="section-toolbar"><h3>${this.t("family_member")}${this.languageCode === "nl" ? "en" : "s"}</h3>${this.addButton(this.languageCode === "nl" ? "Persoon toevoegen" : "Add a person", "person", this.can("manage_people"))}</div>
      <div class="people-grid">${this.people.length ? this.people.map((e) => E`<article class="surface person-card">${this.avatar(e.id)}<div class="row-copy"><h3>${e.name}</h3><p class="muted">${e.role === "parent_admin" ? this.t("role_admin") : e.role === "parent" ? this.t("role_parent") : this.t("role_child")} · ${e.user_id || e.ha_user_id ? this.t("ha_linked") : this.t("ha_not_linked")}</p><small class="muted">${Object.keys(e.permissions || {}).length} ${this.t("permission_overrides")}</small></div>${this.can("manage_people") ? E`<button @click=${() => this.openEditor("person", e)}>${this.languageCode === "nl" ? "Bewerken" : "Edit"}</button><button class="icon-button danger" aria-label=${`${this.languageCode === "nl" ? "Verwijder" : "Remove"} ${e.name}`} @click=${() => this.confirmDelete("people", e)}>×</button>` : O}</article>`) : this.empty(this.languageCode === "nl" ? "Welkom in je gezinsomgeving" : "Welcome to your family space", this.languageCode === "nl" ? "Voeg je eerste familielid toe en koppel het Home Assistant-account." : "Add your first family member and link their Home Assistant user ID.", this.addButton(this.languageCode === "nl" ? "Persoon toevoegen" : "Add a person", "person", this.can("manage_people")))}</div>
      <div class="settings-grid"><article class="surface"><span class="eyebrow">${this.languageCode === "nl" ? "WEERGAVE & STANDAARDEN" : "DISPLAY & DEFAULTS"}</span><h3>${this.titleIcon("mdi:tune", "var(--blue)")}${this.languageCode === "nl" ? "Stel jullie dagritme in" : "Set your everyday rhythm"}</h3><dl><div><dt>${this.languageCode === "nl" ? "Agenda" : "Calendar"}</dt><dd>${e.default_calendar_view || "list"} ${this.languageCode === "nl" ? "weergave" : "view"} · ${this.languageCode === "nl" ? "week start" : "week starts"} ${e.week_start || (this.languageCode === "nl" ? "volgens taal" : "by locale")}</dd></div><div><dt>${this.languageCode === "nl" ? "Dagoverzicht" : "Day overview"}</dt><dd>${e.overview_position || "right"} · ${e.overview_collapsed ? this.languageCode === "nl" ? "ingeklapt" : "collapsed" : this.languageCode === "nl" ? "uitgeklapt" : "expanded"}</dd></div><div><dt>${this.languageCode === "nl" ? "Tijd & taal" : "Time & language"}</dt><dd>${e.time_format || "24"} ${this.languageCode === "nl" ? "uur" : "hour"} · ${e.language || this.locale}</dd></div><div><dt>${this.languageCode === "nl" ? "Maaltijdvakken" : "Meal slots"}</dt><dd>${(e.meal_slots || []).join(", ")}</dd></div><div><dt>${this.languageCode === "nl" ? "Winkels" : "Stores"}</dt><dd>${(e.stores || []).join(", ") || (this.languageCode === "nl" ? "Nog geen winkels" : "No stores yet")}</dd></div><div><dt>${this.languageCode === "nl" ? "Boodschappen standaard" : "Grocery default"}</dt><dd>${this.groceryDefaultLabel(e.default_grocery_list_id)}</dd></div><div><dt>${this.languageCode === "nl" ? "Competitie" : "Competition"}</dt><dd>${e.competition_default || "week"}</dd></div><div><dt>${this.languageCode === "nl" ? "Sync-interval" : "Sync interval"}</dt><dd>${e.sync_interval || 30} ${this.languageCode === "nl" ? "minuten" : "minutes"}</dd></div></dl>${this.addButton(this.languageCode === "nl" ? "Voorkeuren bewerken" : "Edit preferences", "preferences", this.can("manage_settings"), {
			...e,
			theme: this.look.theme,
			palette: this.look.palette,
			layout: this.look.menu
		})}</article>
      <article class="surface"><span class="eyebrow">${this.s("ON TIME", "OP TIJD")}</span><h3>${this.titleIcon("mdi:bell-outline", "var(--amber)")}${this.s("Notifications", "Meldingen")}</h3><dl>${this.people.map((e) => E`<div><dt>${e.name}</dt><dd>${e.notify_service ? this.deviceName(e.notify_service) : this.s("No device", "Geen apparaat")}</dd></div>`)}<div><dt>${this.s("Family", "Gezin")}</dt><dd>${(e.family_notify_services || []).map((e) => this.deviceName(e)).join(", ") || this.s("No device", "Geen apparaat")}</dd></div></dl>${this.addButton(this.s("Choose devices", "Apparaten kiezen"), "notifications", this.can("manage_settings"), { ...e })}</article>
      <article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:tag-outline", "var(--green)")}${this.s("Offers", "Aanbiedingen")}</h3><p class="muted">${this.s("See what is on offer at Dutch supermarkets below the items on your lists.", "Zie onder de items op je lijstjes wat er in de aanbieding is.")}</p><dl><div><dt>${this.s("Shops", "Winkels")}</dt><dd>${(e.offer_stores || []).join(", ") || this.s("All shops", "Alle winkels")}</dd></div><div><dt>${this.s("Lists", "Lijstjes")}</dt><dd>${this.offerLists().filter((e) => e.offers).map((e) => e.name).join(", ") || this.s("Off", "Uit")}</dd></div></dl>${this.addButton(this.s("Choose shops and lists", "Winkels en lijstjes kiezen"), "offers", this.can("manage_settings"))}</article>
      ${this.restockSetting(e)}
      ${this.seesFinances ? E`<article class="surface"><span class="eyebrow">${this.s("SHOPPING", "BOODSCHAPPEN")}</span><h3>${this.titleIcon("mdi:receipt-text-outline", "var(--blue)")}Albert Heijn</h3><family-organizer-ah-setup .hass=${this._hass} .language=${this.locale} @purchases=${() => this.navigate("purchases")}></family-organizer-ah-setup></article>
      <article class="surface"><span class="eyebrow">${this.s("MONEY", "GELD")}</span><h3>${this.titleIcon("mdi:wallet-outline", "var(--green)")}Actual Budget</h3><family-organizer-actual-setup .hass=${this._hass} .language=${this.locale} @finance=${() => this.navigate("finance")}></family-organizer-actual-setup></article>` : O}
      <article class="surface"><span class="eyebrow">${this.languageCode === "nl" ? "MAAK HET EIGEN" : "MAKE YOURSELF AT HOME"}</span><h3>${this.titleIcon("mdi:palette-outline", "var(--pink)")}${this.languageCode === "nl" ? "Uiterlijk" : "Appearance"}</h3><p class="muted">${this.s("Choose a look for this device.", "Kies een uiterlijk voor dit apparaat.")}${this.homePanel ? ` ${this.s("Family Home follows it.", "Family Home volgt dit.")}` : ""}</p>
        ${this.look.palette === "homeassistant" ? E`<p class="muted">${this.s("Light or dark follows your theme in Home Assistant.", "Licht of donker volgt je thema in Home Assistant.")}</p>` : this.lookChoice(this.s("Light or dark", "Licht of donker"), "theme", wi)}
        <h4 class="layout-title">${this.s("Color theme", "Kleurthema")}</h4><div class="theme-options layout-options palette-options" role="group" aria-label=${this.s("Color theme", "Kleurthema")}>${Ci.map((e) => E`<button class=${this.look.palette === e.id ? "active" : ""} aria-pressed=${this.look.palette === e.id} @click=${() => Fi({ palette: e.id })}><span class="palette-colors" aria-hidden="true">${e.colors.map((e) => E`<i style=${`background:${e}`}></i>`)}</span>${this.s(e.en, e.nl)}</button>`)}</div>
        ${this.lookChoice(this.s("Menu", "Menu"), "menu", Ti)}${this.kioskChoice()}<label class="idle-choice">${this.s("Tablet on the wall: back to Today when nobody uses this device", "Tablet aan de muur: terug naar Vandaag als niemand dit apparaat gebruikt")}<select @change=${(e) => this.setIdleMinutes(Number(e.target.value))}>${[
			0,
			1,
			2,
			5,
			10
		].map((e) => E`<option value=${e} ?selected=${e === this.idleMinutes}>${e ? this.s(`After ${e} min`, `Na ${e} min`) : this.s("Off", "Uit")}</option>`)}</select></label>
        ${this.bellChoice()}${this.frameChoice(e)}
        <hr><span class="eyebrow">AI</span><h3>${this.titleIcon("mdi:image-text", "var(--violet)")}${this.s("AI for photos", "AI voor foto’s")}</h3><p class="muted">${this.s("Turns a photo of a letter into events. Works with a local AI too.", "Maakt van een foto van een brief afspraken. Werkt ook met een lokale AI.")}</p>${this.addButton(this.s("Choose AI", "AI kiezen"), "ai", this.can("manage_settings"), { ...e })}<hr><span class="eyebrow">${this.languageCode === "nl" ? "AGENDA-KOPPELINGEN" : "CALENDAR CONNECTIONS"}</span><h3>${this.titleIcon("mdi:calendar-sync", "var(--green)")}${this.languageCode === "nl" ? "Houd agenda’s in sync" : "Keep calendars in sync"}</h3><p class="muted">${this.s("Show the calendars that Home Assistant already has, such as Google, iCloud or your waste calendar.", "Toon de agenda’s die Home Assistant al heeft, zoals Google, iCloud of je afvalkalender.")}</p>${this.addButton(this.s("Choose calendars", "Agenda’s kiezen"), "ha-calendars", this.can("manage_settings"))}<p class="muted">${this.languageCode === "nl" ? "Bronnen en inloggegevens worden veilig in Home Assistant beheerd, nooit in dit paneel." : "Sources and credentials are managed securely in Home Assistant, never in this panel."}</p><a class="button-link" href="/config/integrations/integration/family_organizer">${this.languageCode === "nl" ? "Open integratie-instellingen" : "Open integration settings"} →</a><p class="muted">${this.languageCode === "nl" ? "Instellingen → Apparaten & diensten → Family Organizer → Configureren." : "Settings → Devices & services → Family Organizer → Configure."}</p>${(this.data.calendar.sources || []).map((e) => E`<div class="compact-row"><span class="event-dot" style=${`background:${this.color(e.color)}`}></span><strong>${e.name}</strong><span class="muted">${e.enabled === !1 ? this.languageCode === "nl" ? "Uitgeschakeld" : "Disabled" : e.failed ? this.s("Not reachable", "Niet bereikbaar") : this.languageCode === "nl" ? "Verbonden" : "Connected"}</span>${this.can("manage_calendar_all") && e.source_type !== "ha" ? E`<button class="icon-button" aria-label=${`${this.languageCode === "nl" ? "Bewerk" : "Edit"} ${e.name}`} @click=${() => this.openEditor("calendar-source", e)}>✎</button>` : O}</div>`)}</article></div></section>`;
	}
	field(e, t, n = "", r = "text", i = !1, a = {}) {
		return E`<label>${this.x(e)}<input name=${t} type=${r} .value=${String(n ?? "")} ?required=${i} min=${a.min ?? O} max=${a.max ?? O} step=${a.step ?? O} placeholder=${a.placeholder ? this.x(a.placeholder) : O} list=${a.list ?? O} accept=${a.accept ?? O} ?autofocus=${a.autofocus || !1}></label>`;
	}
	select(e, t, n, r) {
		let i = `editor-${t}`;
		return E`<div class="form-field"><label for=${i}>${this.x(e)}</label><select id=${i} name=${t}>${r.map(([e, t]) => E`<option value=${e} ?selected=${e === n}>${this.x(t)}</option>`)}</select></div>`;
	}
	textarea(e, t, n = "", r = "") {
		return E`<label class="full">${this.x(e)}<textarea name=${t} rows="4" .value=${n} placeholder=${this.x(r)}></textarea></label>`;
	}
	personChecks(e, t = [], n = !1) {
		return E`<fieldset class="full"><legend>${this.x("Family members")}</legend><div class="checkbox-group">${this.people.filter((e) => !n || e.id === this.me?.id).map((n) => E`<label class="check"><input type="checkbox" name=${e} value=${n.id} ?checked=${t.includes(n.id)}>${this.avatar(n.id)}${n.name}</label>`)}</div></fieldset>`;
	}
	shared(e) {
		return E`<label class="check full"><input name="shared" type="checkbox" ?checked=${e.shared !== !1}>${this.x("Share with the family")}</label>`;
	}
	showNotifyFields(e) {
		let t = e.target.form, n = (e) => !!t.elements.namedItem(e)?.checked;
		t.querySelectorAll("[data-notify]").forEach((e) => {
			let t = e.dataset.notify;
			e.hidden = t === "travel-choice" ? n("all_day") : t === "travel" ? !n("travel_notify") || n("all_day") : t === "to" ? !n("notify") && (!n("travel_notify") || n("all_day")) : !n("notify") || t === "timed" && n("all_day") || t === "day" && !n("all_day");
		});
	}
	notifyFields(e, t, n, r) {
		let i = this.people.filter((e) => !e.notify_service).map((e) => e.name).join(", "), a = n === "event" ? this.s("The people in this event", "De personen bij deze afspraak") : this.s("The people of this task", "De personen van dit taakje");
		return E`<fieldset class="full notify-box"><legend>${this.s("Notification", "Melding")}</legend>
      <label class="check full"><input name="notify" type="checkbox" ?checked=${e} @change=${(e) => this.showNotifyFields(e)}>${this.s("Send a notification", "Stuur een melding")}</label>
      <div class="full notify-box" data-notify="all" ?hidden=${!e}>${r}</div>
      ${n === "event" ? this.travelFields(t) : O}
      <div class="full notify-box" data-notify="to" ?hidden=${!e && !(n === "event" && t.travel_notify && !t.all_day)}>
        ${this.select(this.s("To", "Naar"), "notify_to", t.notify_to || "people", [
			["people", a],
			["family", this.s("The family device", "Het gezinsapparaat")],
			["both", this.s("Both", "Allebei")]
		])}
        <p class="muted full">${this.s("Without a person or device it goes to the family device.", "Zonder persoon of apparaat gaat de melding naar het gezinsapparaat.")}${i ? ` ${this.s("No device chosen yet for:", "Nog geen apparaat gekozen voor:")} ${i} ${this.s("(Settings → Notifications).", "(Instellingen → Meldingen).")}` : ""}</p>
      </div></fieldset>`;
	}
	contactPicker(e) {
		return E`<label class="form-field"><span>${this.s("Contact", "Contact")}</span><select name="contact_id" @change=${(e) => {
			let t = e.target, n = this.contacts.find((e) => e.id === t.value);
			n && (t.form.elements.namedItem("location").value = this.contactLocation(n));
		}}><option value="">${this.s("No contact", "Geen contact")}</option>${this.contacts.map((t) => E`<option value=${t.id} ?selected=${t.id === e.contact_id}>${t.name}</option>`)}</select></label>`;
	}
	travelValues(e, t) {
		let n = (t) => String(e[t] ?? "").trim() === "" ? null : Number(e[t]), r = "contact_id" in e ? e.contact_id || null : t.contact_id || null, i = this.contacts.find((e) => e.id === r);
		i && "location" in e && ![this.contactLocation(i), t.contact_id === r ? t.location : null].includes(String(e.location).trim()) && (r = null);
		let a = n("prep_minutes"), o = Number(this.settingsData.travel_prep_minutes ?? 15);
		return {
			contact_id: r,
			travel_notify: "travel_notify" in e,
			travel_minutes: n("travel_minutes"),
			prep_minutes: a === o ? null : a
		};
	}
	travelFields(e) {
		let t = !!e.travel_notify, n = this.settingsData.travel_prep_minutes ?? 15;
		return E`<label class="check full" data-notify="travel-choice" ?hidden=${!!e.all_day}><input name="travel_notify" type="checkbox" ?checked=${t} @change=${(e) => this.showNotifyFields(e)}>${this.s("Travel notification: tell me when to leave", "Reismelding: zeg wanneer ik moet vertrekken")}</label>
      <div class="full notify-box" data-notify="travel" ?hidden=${!t || !!e.all_day}>
        ${this.field(this.s("Preparation time (minutes)", "Voorbereidingstijd (minuten)"), "prep_minutes", e.prep_minutes ?? n, "number", !1, {
			min: 0,
			max: 240
		})}
        ${this.field(this.s("Travel time (minutes)", "Reistijd (minuten)"), "travel_minutes", e.travel_minutes ?? "", "number", !1, {
			min: 0,
			max: 1440,
			placeholder: this.s("Automatic", "Automatisch")
		})}
        <p class="full"><button type="button" @click=${(t) => void this.tryTravel(t.currentTarget.form, e)}>${this.s("Calculate travel time", "Bereken reistijd")}</button> <span role="status">${this.travelResult}</span></p>
        <p class="muted full">${this.s("Automatic is the driving time from home; the address is sent to Waze for this.", "Automatisch is de rijtijd met de auto vanaf huis; het adres gaat daarvoor naar Waze.")}</p>
      </div>`;
	}
	async tryTravel(e, t) {
		let n = Object.fromEntries(new FormData(e));
		this.travelResult = this.s("Calculating…", "Berekenen…");
		try {
			let e = await this._hass.callWS({
				type: "family_organizer/travel_time",
				item: {
					location: n.location ?? t.location,
					...this.travelValues(n, t)
				}
			}), r = e.minutes + e.preparation;
			this.travelResult = this.s(`${e.minutes} min travel + ${e.preparation} min preparation = notification ${r} minutes before.`, `${e.minutes} min reistijd + ${e.preparation} min voorbereiding = melding ${r} minuten van tevoren.`);
		} catch (e) {
			this.travelResult = this.message(e);
		}
	}
	get defaultLead() {
		return this.settingsData.reminders_enabled === !1 ? -1 : Number(this.settingsData.default_reminder_minutes ?? 15);
	}
	leadOptions(e) {
		let t = [
			[0, this.s("At the start", "Bij het begin")],
			[5, this.s("5 minutes before", "5 minuten ervoor")],
			[15, this.s("15 minutes before", "15 minuten ervoor")],
			[30, this.s("30 minutes before", "30 minuten ervoor")],
			[60, this.s("1 hour before", "1 uur ervoor")],
			[120, this.s("2 hours before", "2 uur ervoor")],
			[1440, this.s("1 day before", "1 dag ervoor")]
		];
		return e !== void 0 && e >= 0 && !t.some(([t]) => t === e) && t.push([e, this.s(`${e} minutes before`, `${e} minuten ervoor`)]), [...t.sort((e, t) => e[0] - t[0]).map(([e, t]) => [String(e), t]), ["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]];
	}
	dayOptions() {
		return [
			["0", this.s("On the day", "Op de dag zelf")],
			["1440", this.s("1 day before", "1 dag ervoor")],
			["2880", this.s("2 days before", "2 dagen ervoor")],
			["10080", this.s("1 week before", "1 week ervoor")]
		];
	}
	eventNotifyFields(e) {
		let t = e.id ? wt(e, this.defaultLead) : wt(e, -1), n = !!e.all_day, r = !n && t !== void 0 ? t : Math.max(0, Number(this.settingsData.default_reminder_minutes ?? 15));
		return this.notifyFields(t !== void 0, e, "event", E`
      <div class="full" data-notify="timed" ?hidden=${n || t === void 0}>${this.select(this.s("When", "Wanneer"), "reminder", !n && t === 1440 && e.reminder_time ? "evening" : String(r), this.leadOptions(r))}</div>
      <div class="full notify-box" data-notify="day" ?hidden=${!n || t === void 0}>${this.select(this.s("Day", "Dag"), "reminder_day", String(n && t !== void 0 ? t : 0), this.dayOptions())}${this.field(this.s("Time", "Tijd"), "reminder_time", e.reminder_time || "09:00", "time", !0)}</div>`);
	}
	reminderText(e) {
		let t = wt(e, this.defaultLead);
		if (t === void 0) return this.s("Off", "Uit");
		let n = e.all_day || e.reminder_time, r = (n ? this.dayOptions() : this.leadOptions(t)).find(([e]) => e === String(t))?.[1] || "";
		return n ? `${r}, ${e.reminder_time || "09:00"}` : r;
	}
	async loadNotifyDevices() {
		try {
			this.notifyDevices = await this._hass.callWS({ type: "family_organizer/notify_devices" });
		} catch (e) {
			this.notifyDevices = [], this.error = this.message(e);
		}
	}
	deviceName(e) {
		return this.notifyDevices?.find((t) => t.id === e)?.name || e.replace(/^mobile_app_/, "").replaceAll("_", " ");
	}
	devicesWith(e) {
		let t = this.notifyDevices || [];
		return [...t, ...e.filter((e) => e && !t.some((t) => t.id === e)).map((e) => ({
			id: e,
			name: `${this.deviceName(e)} ${this.s("(not found)", "(niet gevonden)")}`
		}))];
	}
	async testDevice(e) {
		this.error = "", this.notice = "";
		try {
			for (let t of e) await this._hass.callWS({
				type: "family_organizer/test_notification",
				service: t
			});
			this.notice = this.s("Test notification sent. Check the device.", "Testmelding verstuurd. Kijk op het apparaat.");
		} catch (e) {
			this.error = this.message(e);
		}
	}
	notificationFields(e) {
		if (!this.notifyDevices) return E`<p class="muted full" role="status">${this.s("Looking for devices…", "Apparaten zoeken…")}</p>`;
		let t = e.family_notify_services || [], n = (e, t, n) => E`<select name=${e} aria-label=${n}><option value="">${this.s("No device", "Geen apparaat")}</option>${this.devicesWith([t]).map((e) => E`<option value=${e.id} ?selected=${e.id === t}>${e.name}</option>`)}</select>`, r = (e) => E`<button type="button" @click=${(t) => {
			let n = e(t.currentTarget.closest("fieldset,.device-row"));
			n.length ? this.testDevice(n) : this.notice = this.s("Choose a device first.", "Kies eerst een apparaat.");
		}}>${this.s("Test", "Test")}</button>`;
		return E`${this.notice ? E`<p class="full" role="status"><strong>${this.notice}</strong></p>` : O}
      ${this.notifyDevices.length ? O : E`<p class="full">${this.s("No devices found. Install the Home Assistant app on a phone or tablet, sign in, and allow notifications.", "Geen apparaten gevonden. Installeer de Home Assistant-app op een telefoon of tablet, log in en sta meldingen toe.")}</p>`}
      <fieldset class="full"><legend>${this.s("Device per person", "Apparaat per persoon")}</legend><div class="notify-box">${this.people.map((e) => E`<div class="device-row">${this.avatar(e.id)}<strong>${e.name}</strong>${n(`device_${e.id}`, e.notify_service || "", e.name)}${r((e) => [e.querySelector("select").value].filter(Boolean))}</div>`)}</div></fieldset>
      <fieldset class="full"><legend>${this.s("Family device", "Gezinsapparaat")}</legend><p class="muted">${this.s("Gets the family notifications. Tick more than one if everyone should get them.", "Krijgt de gezinsmeldingen. Vink er meer aan als iedereen ze moet krijgen.")}</p><div class="checkbox-group">${this.devicesWith(t).map((e) => E`<label class="check"><input name="family_notify_services" type="checkbox" value=${e.id} ?checked=${t.includes(e.id)}>${e.name}</label>`)}</div><p>${r((e) => [...e.querySelectorAll("input:checked")].map((e) => e.value))}</p></fieldset>
      ${this.field(this.s("Preparation time for travel notifications (minutes)", "Voorbereidingstijd bij reismeldingen (minuten)"), "travel_prep_minutes", e.travel_prep_minutes ?? 15, "number", !0, {
			min: 0,
			max: 240
		})}
      <details class="full"><summary>${this.s("More options", "Meer opties")}</summary><div class="notify-box">
        <label class="check full"><input name="reminders_enabled" type="checkbox" ?checked=${e.reminders_enabled !== !1}>${this.s("Notifications on", "Meldingen aan")}</label>
        ${this.select(this.s("Imported events without their own choice", "Geïmporteerde afspraken zonder eigen keuze"), "default_reminder_minutes", String(e.default_reminder_minutes ?? 15), [["-1", this.s("No notification", "Geen melding")], ...this.leadOptions(Number(e.default_reminder_minutes ?? 15)).filter(([e]) => e !== "evening")])}
        ${this.field(this.s("Send today’s agenda to the family device at (optional)", "Stuur de agenda van vandaag naar het gezinsapparaat om (optioneel)"), "daily_agenda_time", e.daily_agenda_time || "", "time")}
        <label class="check full"><input name="chore_overdue_notify_enabled" type="checkbox" ?checked=${!!e.chore_overdue_notify_enabled}>${this.s("Notify when a task is overdue", "Stuur een melding als een taakje te laat is")}</label>
        <label class="full">${this.s("Also send overdue tasks to", "Stuur te late taakjes ook naar")}${n("chore_overdue_extra_service", e.chore_overdue_extra_service || "", this.s("Extra device", "Extra apparaat"))}</label>
      </div></details>`;
	}
	haCalendarFields() {
		if (!this.haCalendars) return E`<p class="muted full" role="status">${this.s("Looking for calendars…", "Agenda’s zoeken…")}</p>`;
		if (!this.haCalendars.length) return E`<p class="full">${this.s("Home Assistant has no other calendars yet. Add one, such as Google Calendar, iCloud (CalDAV) or your waste calendar, in Settings → Devices & services.", "Home Assistant heeft nog geen andere agenda’s. Voeg er een toe, zoals Google Agenda, iCloud (CalDAV) of je afvalkalender, bij Instellingen → Apparaten & diensten.")}</p>`;
		let e = [
			"#2563eb",
			"#16a34a",
			"#d97706",
			"#db2777",
			"#7c3aed",
			"#0891b2"
		];
		return E`<p class="muted full">${this.s("Tick the calendars you want to see here.", "Vink aan welke agenda’s je hier wilt zien.")}</p>${this.haCalendars.map((t, n) => {
			let r = t.entity_id, i = (this.settingsData.ha_calendars || []).find((e) => e.entity_id === r);
			return E`<fieldset class="full notify-box"><legend>${t.name}</legend>
        <label class="check full"><input name=${`use_${r}`} type="checkbox" ?checked=${!!i}>${this.s("Show", "Tonen")}<span class="muted">${t.can_create ? this.s("You can also add events", "Je kunt er ook afspraken in zetten") : this.s("Read only", "Alleen lezen")}</span></label>
        ${this.select(this.s("For", "Voor"), `person_${r}`, i?.person_id || "", [["", this.s("The whole family", "Het hele gezin")], ...this.people.map((e) => [e.id, e.name])])}
        ${this.select(this.s("Notification for every event", "Melding bij elke afspraak"), `notify_${r}`, i?.notify || "", [
				["", this.s("No notification", "Geen melding")],
				["15", this.s("15 minutes before", "15 minuten ervoor")],
				["60", this.s("1 hour before", "1 uur ervoor")],
				["evening", this.s("The evening before at 20:00", "De avond ervoor om 20:00")]
			])}
        ${this.field(this.s("Color", "Kleur"), `color_${r}`, i?.color || e[n % e.length], "color")}
      </fieldset>`;
		})}`;
	}
	weekGroceryFields(e) {
		let t = F(/* @__PURE__ */ new Date());
		return E`<fieldset class="full meal-choices"><legend>${this.s("Meals", "Maaltijden")}</legend>${this.weekMeals(e.start).map((e) => E`<label class="check"><input name="meal_ids" type="checkbox" value=${e.id} ?checked=${!e.on_list && e.day >= t}><span><strong>${e.title}</strong> <span class="muted">${this.date(e.day, { weekday: "long" })} · ${R(Number(e.servings || 1))} ${this.x("servings")}${e.on_list ? ` · ${this.s("already added", "al toegevoegd")}` : ""}</span></span></label>`)}</fieldset>
      ${this.select(this.s("To list", "Naar lijst"), "list_id", this.listId, this.shoppingListOptions())}
      <p class="muted full">${this.s("The same ingredients are added up. Meals without a recipe are not shown.", "Dezelfde ingrediënten worden opgeteld. Maaltijden zonder recept staan er niet bij.")}</p>`;
	}
	stapleFields(e) {
		let t = this.data.groceries.staples || [], n = new Set((this.data.groceries.items || []).filter((t) => t.list_id === e.list_id && !t.checked).map((e) => String(e.name).trim().toLowerCase()));
		return E`${t.length ? E`<fieldset class="full"><legend>${this.s("Add to the list", "Op de lijst zetten")}</legend>${t.map((e) => {
			let t = n.has(String(e.name).trim().toLowerCase());
			return E`<div class="device-row"><label class="check"><input name="staple_ids" type="checkbox" value=${e.id} ?checked=${!t} ?disabled=${t}>${e.name}<span class="muted">${R(Number(e.quantity || 1))}×${t ? ` · ${this.s("already on the list", "staat al op de lijst")}` : ""}</span></label><button type="button" class="icon-button" aria-label=${`${this.x("Remove")} ${e.name}`} @click=${() => void this.removeStaple(e)}>×</button></div>`;
		})}</fieldset>` : E`<p class="muted full">${this.s("Things you buy every week, such as milk and bread. Add them once and put them on the list with one tap.", "Wat je elke week koopt, zoals melk en brood. Voeg het één keer toe en zet het daarna met één tik op de lijst.")}</p>`}
      ${this.field(this.s("New regular item (optional)", "Nieuw vast product (optioneel)"), "name", "")}${this.field("Quantity", "quantity", 1, "number", !0, {
			min: .001,
			step: "any"
		})}`;
	}
	async removeStaple(e) {
		try {
			await this._hass.callWS({
				type: "family_organizer/delete",
				resource: "groceries",
				collection: "staples",
				item_id: e.id
			}), await this.load();
		} catch (e) {
			this.error = this.message(e);
		}
	}
	haUserPicker(e) {
		let t = e.user_id || e.ha_user_id || "", n = this.haUsers.filter((t) => !t.person_id || t.person_id === e.id);
		return E`<div class="form-field full"><label for="editor-ha-user">${this.x("Copy from Home Assistant user")}</label>
      <select id="editor-ha-user" @change=${(e) => this.applyHaUser(e.target.value)}>
        <option value="" ?selected=${!t}>${this.x("Don’t link a Home Assistant user")}</option>
        ${n.map((e) => E`<option value=${e.id} ?selected=${e.id === t}>${e.name}</option>`)}
      </select>
      <label class="check"><input name="sync_picture" type="checkbox" ?checked=${!!e.sync_picture} ?disabled=${!t}>${this.x("Keep profile picture in sync with Home Assistant")}</label>
      <p class="muted">${this.x("Only users that aren’t linked to another family member are listed. The name and profile picture are copied over.")}</p></div>`;
	}
	dialog() {
		let { kind: e, item: t } = this.editor, n = this.languageCode === "nl" ? {
			quick: "Wat wil je toevoegen?",
			"event-detail": t.title,
			event: t.id ? t.recurrence ? "Afspraakreeks bewerken" : "Afspraak bewerken" : "Afspraak toevoegen",
			grocery: t.id ? "Item bewerken" : "Item toevoegen",
			list: t.id ? "Lijst bewerken" : "Lijst maken",
			"recipe-import": "Recept van internet importeren",
			meal: t.id ? "Geplande maaltijd bewerken" : "Maaltijd plannen",
			chore: t.id ? "Klus bewerken" : "Klus inplannen",
			points: "Gezinspunten aanpassen",
			reward: t.id ? "Prijs bewerken" : "Prijs toevoegen",
			recipe: t.id ? "Recept bewerken" : "Favoriet recept opslaan",
			categories: "Receptcategorieën",
			category: t.id ? "Categorie bewerken" : "Categorie maken",
			"calendar-categories": "Agendacategorieën",
			"calendar-category": t.id ? "Agendacategorie bewerken" : "Agendacategorie maken",
			"calendar-source": "Agendakoppeling bewerken",
			person: t.id ? "Familielid bewerken" : "Familielid toevoegen",
			contact: t.id ? "Contact bewerken" : "Contact toevoegen",
			scan: "Foto wordt afspraak",
			ai: "AI voor foto’s",
			offers: "Aanbiedingen",
			"photo-frame": "Fotolijst",
			preferences: "Weergave & standaarden",
			notifications: "Meldingen",
			"ha-calendars": "Agenda’s uit Home Assistant",
			"week-groceries": "Week naar boodschappenlijst",
			staples: "Vaste boodschappen",
			delete: "Dit item verwijderen?"
		} : {
			quick: "What would you like to add?",
			"event-detail": t.title,
			event: t.id ? t.recurrence ? "Edit event series" : "Edit event" : "Add an event",
			grocery: t.id ? "Edit item" : "Add item",
			list: t.id ? "Edit list" : "Create a list",
			"recipe-import": "Import a recipe from the web",
			meal: t.id ? "Edit planned meal" : "Plan a meal",
			chore: t.id ? "Edit chore" : "Schedule a chore",
			points: "Adjust family points",
			reward: t.id ? "Edit prize" : "Add a prize",
			recipe: t.id ? "Edit recipe" : "Save a favorite recipe",
			categories: "Recipe categories",
			category: t.id ? "Edit category" : "Create a category",
			"calendar-categories": "Calendar categories",
			"calendar-category": t.id ? "Edit calendar category" : "Create a calendar category",
			"calendar-source": "Edit calendar connection",
			contact: t.id ? "Edit contact" : "Add a contact",
			scan: "Photo to event",
			ai: "AI for photos",
			offers: "Offers",
			"photo-frame": "Photo frame",
			person: t.id ? "Edit family member" : "Add a family member",
			preferences: "Display & defaults",
			notifications: "Notifications",
			"ha-calendars": "Home Assistant calendars",
			"week-groceries": "Week to shopping list",
			staples: "Regular groceries",
			delete: "Delete this item?"
		}, r = ![
			"quick",
			"event-detail",
			"categories",
			"calendar-categories"
		].includes(e);
		return E`<dialog class=${`editor-dialog ${e === "event-detail" ? "detail-dialog" : ""}`} aria-labelledby="dialog-title" @cancel=${(e) => {
			e.preventDefault(), this.closeEditor();
		}} @click=${(e) => {
			if (e.target === e.currentTarget) {
				let t = e.currentTarget.getBoundingClientRect();
				(e.clientX < t.left || e.clientX > t.right || e.clientY < t.top || e.clientY > t.bottom) && this.closeEditor();
			}
		}}>
      <header class="dialog-heading"><div><span class="eyebrow">FAMILY ORGANIZER</span><h2 id="dialog-title">${n[e]}</h2></div><button type="button" class="icon-button" aria-label=${this.t("close_dialog")} ?disabled=${this.saving} @click=${() => this.closeEditor()}>×</button></header>
      ${this.error ? E`<div class="banner error" role="alert">${this.error}</div>` : O}
      ${r ? E`<form @submit=${(e) => void this.saveEditor(e)}><fieldset class="form-fields" ?disabled=${this.saving}>${this.editorFields(e, t)}</fieldset><footer class="dialog-footer"><span class="muted" role="status">${this.saving ? this.t("saving") : e === "event" && t.recurrence ? this.languageCode === "nl" ? "Wijzigingen gelden voor de hele reeks." : "Changes apply to the entire series." : ""}</span><button type="button" ?disabled=${this.saving} @click=${() => this.closeEditor()}>${this.t("cancel")}</button><button class=${e === "delete" ? "danger-primary" : "primary"} ?disabled=${this.saving}>${this.saving ? this.t("saving") : e === "delete" ? this.t("delete") : this.t("save")}</button></footer></form>` : E`<div class="dialog-content">${e === "quick" ? this.quickMenu() : e === "event-detail" ? this.eventDetail(t) : e === "calendar-categories" ? this.calendarCategoryManager() : this.categoryManager()}</div>`}
    </dialog>`;
	}
	quickMenu() {
		let e = [
			{
				kind: "event",
				title: "Calendar event",
				description: "Make time for what matters",
				icon: "▦",
				enabled: this.canEvent(),
				item: { day: this.selectedDay }
			},
			{
				kind: "scan",
				title: this.s("Photo to event", "Foto wordt afspraak"),
				description: this.s("Read the dates from a letter or flyer", "Haal de datums uit een brief of flyer"),
				icon: "◉",
				enabled: this.canEvent(),
				item: {}
			},
			{
				kind: "grocery",
				title: "Shopping item",
				description: "Remember it before you forget it",
				icon: "▤",
				enabled: this.can("manage_groceries"),
				item: { list_id: this.listId }
			},
			{
				kind: "grocery",
				title: "To-do",
				description: "Get it off your mind and onto the list",
				icon: "☑",
				enabled: this.can("manage_groceries"),
				item: { list_type: "todo" }
			},
			{
				kind: "meal",
				title: "Planned meal",
				description: "Give dinner a little direction",
				icon: "♧",
				enabled: this.can("manage_meal_plan"),
				item: {
					day: this.selectedDay,
					slot: (this.settingsData.meal_slots || ["dinner"])[0],
					servings: 4
				}
			},
			{
				kind: "chore",
				title: "Family chore",
				description: "Share the load, celebrate the effort",
				icon: "✓",
				enabled: this.can("manage_chores"),
				item: {}
			},
			{
				kind: "recipe",
				title: "Favorite recipe",
				description: "Keep a good thing close",
				icon: "♧",
				enabled: this.can("manage_recipes"),
				item: {}
			}
		];
		return E`<div class="quick-menu">${e.filter((e) => e.enabled).map((e) => E`<button @click=${() => this.openEditor(e.kind, e.item)}><span class="quick-icon" aria-hidden="true">${e.icon}</span><span><strong>${this.x(e.title)}</strong><small>${this.x(e.description)}</small></span><span aria-hidden="true">→</span></button>`)}</div>
      ${e.every((e) => !e.enabled) ? this.empty(this.t("view_only"), this.t("ask_admin_permissions")) : O}`;
	}
	eventDetail(e) {
		return E`<div class="event-detail"><div class="detail-date" style=${`--event-color:${this.eventColor(e)}`}><span>${this.date(F(new Date(e.occurrence_start)), { month: "short" })}</span><strong>${new Date(e.occurrence_start).getDate()}</strong></div><div><h3>${this.date(F(new Date(e.occurrence_start)))}</h3><p>${e.all_day ? this.s("All day", "Hele dag") : `${this.time(e.occurrence_start)} – ${this.time(e.occurrence_end)}`}</p>${F(new Date(e.occurrence_start)) === F(new Date(e.occurrence_end)) ? O : E`<p class="muted">${this.s("Ends", "Eindigt")} ${this.date(F(new Date(e.all_day ? new Date(e.occurrence_end).getTime() - 1 : e.occurrence_end)))}</p>`}</div></div><dl class="event-metadata"><div><dt>${this.s("Where", "Waar")}</dt><dd>${e.location || this.s("No location", "Geen locatie")}</dd></div><div><dt>${this.s("Who", "Wie")}</dt><dd class="event-people">${(e.person_ids || []).map((e) => E`<span class="check">${this.avatar(e)}${this.person(e)?.name || this.s("Family member", "Familielid")}</span>`)}</dd></div><div><dt>${this.s("Repeats", "Herhaalt")}</dt><dd>${e.recurrence || (e.series ? this.s("Yes", "Ja") : this.s("Does not repeat", "Herhaalt niet"))}</dd></div><div><dt>${this.s("Notification", "Melding")}</dt><dd>${this.reminderText(e)}</dd></div>${e.travel_notify && !e.all_day ? E`<div><dt>${this.s("Travel", "Reismelding")}</dt><dd>${this.s("On", "Aan")}, ${e.prep_minutes ?? this.settingsData.travel_prep_minutes ?? 15} ${this.s("min to get ready", "min voorbereiding")}</dd></div>` : O}<div><dt>${this.s("Visibility", "Zichtbaarheid")}</dt><dd>${e.shared === !1 ? this.s("Private", "Privé") : this.s("Shared with family", "Gedeeld met gezin")}</dd></div></dl>${e.description ? E`<p class="event-description">${e.description}</p>` : O}${this.isHaEvent(e) ? E`<p class="muted">${this.s("From the calendar", "Uit de agenda")} ${(this.data.calendar.sources || []).find((t) => t.id === e.source_id)?.name || ""}.${e.can_update && e.can_delete ? "" : ` ${this.s("Changes that are missing here can be made in that calendar.", "Wat hier niet kan, wijzig je in die agenda zelf.")}`}</p>` : e.source_id ? E`<p class="muted">${this.s("Imported calendar event. People, category, reminder and visibility are kept; other changes are replaced on the next sync.", "Geïmporteerde agenda-afspraak. Personen, categorie, herinnering en zichtbaarheid blijven bewaard; andere wijzigingen worden bij de volgende sync vervangen.")}</p>` : O}${this.eventActions(e)}`;
	}
	isHaEvent(e) {
		return String(e?.id || "").startsWith("ha|");
	}
	eventActions(e) {
		let t = this.canEvent(e), n = this.isHaEvent(e), r = !n && !!e.recurrence && !e.source_id && !e.unsupported_recurrence, i = { _reason: this.s("Only this day is removed. The rest of the series stays.", "Alleen deze keer wordt verwijderd. De rest van de reeks blijft staan.") }, a = (t, n = {}, r = !1) => E`<button class=${r ? "primary" : ""} @click=${() => this.openEditor("event", {
			...e,
			...n
		})}>${t}</button>`, o = (t, n = {}) => E`<button class="danger" @click=${() => this.confirmDelete("calendar", {
			...e,
			...n
		})}>${t}</button>`, s = this.s("Edit only this one", "Alleen deze bewerken"), c = this.s("Delete only this one", "Alleen deze verwijderen"), l = this.s("Delete series", "Verwijderen reeks"), u = (t) => ({
			type: "family_organizer/ha_event",
			action: "delete",
			event_id: e.id,
			scope: t
		}), d = e.all_day ? F(new Date(e.occurrence_start)) : e.occurrence_start, f = e.all_day ? F(new Date(e.occurrence_end)) : e.occurrence_end;
		return E`<div class="detail-actions">${t ? n ? E`${a(e.series ? s : this.s("Edit event", "Bewerken afspraak"), {
			_scope: "one",
			_detailsOnly: !e.can_update
		}, !0)}
        ${e.series ? a(this.s("People and notification of the series", "Personen en melding van de reeks"), {
			_scope: "all",
			_detailsOnly: !0
		}) : O}
        ${e.can_delete ? E`${o(e.series ? c : this.s("Delete event", "Verwijderen afspraak"), {
			_request: u("one"),
			...e.series ? i : {}
		})}${e.series ? o(l, {
			_request: u("all"),
			_reason: this.x("This removes the entire repeating event series.")
		}) : O}` : O}` : E`${r ? a(s, {
			start: d,
			end: f,
			recurrence: null,
			_occurrence: e.occurrence_start
		}, !0) : O}
        ${a(`${this.s("Edit", "Bewerken")} ${e.recurrence ? this.s("series", "reeks") : this.s("event", "afspraak")}`, {}, !r)}
        ${r ? o(c, {
			...i,
			_request: {
				type: "family_organizer/change_occurrence",
				event_id: e.id,
				start: e.occurrence_start
			}
		}) : O}
        ${o(e.recurrence ? l : this.s("Delete event", "Verwijderen afspraak"))}` : O}${this.canEvent() ? E`<button @click=${() => {
			let t = st(e);
			this.can("manage_calendar_all") || (t.person_ids = [this.me?.id].filter(Boolean)), this.openEditor("event", t);
		}}>${this.s("Duplicate", "Dupliceren")}</button>` : O}</div>`;
	}
	categoryManager() {
		return E`${this.addButton("New category", "category", this.can("manage_recipes"))}<div class="category-list">${(this.data.recipes.categories || []).map((e) => E`<div class="compact-row"><strong class="row-copy">${this.categoryPath(e)}</strong><button @click=${() => this.openEditor("category", e)}>${this.x("Edit")}</button><button class="danger" @click=${() => this.confirmDelete("recipes", e, "categories")}>${this.t("delete")}</button></div>`)}</div>`;
	}
	calendarCategoryManager() {
		return E`${this.addButton(this.s("New category", "Nieuwe categorie"), "calendar-category", this.can("manage_calendar_all"))}<div class="category-list">${this.calendarCategories().map((e) => E`<div class="compact-row" style=${`--event-color:${e.color}`}><span class="event-dot" aria-hidden="true"></span><strong class="row-copy">${e.icon} ${e.label}</strong><button @click=${() => this.openEditor("calendar-category", {
			id: e.id,
			name: e.label,
			icon: e.icon,
			color: e.color
		})}>${this.x("Edit")}</button><button class="danger" @click=${() => this.confirmDelete("calendar", {
			id: e.id,
			title: e.label
		}, "categories")}>${this.t("delete")}</button></div>`)}</div>`;
	}
	editorFields(e, t) {
		if (e === "delete") {
			let e = t._reason ? t._reason : this.editor?.collection === "lists" ? this.x("All items on this list will also be removed.") : this.editor?.collection === "categories" ? this.x("Recipes are kept. Child categories move to the parent.") : t.recurrence ? this.x("This removes the entire repeating event series.") : this.x("This cannot be undone.");
			return E`<div class="full"><p>${this.t("delete")} <strong>${t.title || t.name || this.x("this item")}</strong>?</p><p class="muted">${e}</p></div>`;
		}
		if (e === "event") {
			let e = (e) => {
				if (!e) return "";
				let t = new Date(e.length === 10 ? `${e}T00:00:00` : e);
				return `${F(t)}T${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
			}, n = e(t.start), r = e(t.end), i = t.day || n.slice(0, 10) || this.selectedDay, a = [
				["", "Does not repeat"],
				["FREQ=DAILY", "Every day"],
				["FREQ=WEEKLY", "Every week"],
				["FREQ=MONTHLY", "Every month"],
				["FREQ=YEARLY", "Every year"]
			];
			t.recurrence && !a.some(([e]) => e === t.recurrence) && a.push([t.recurrence, `${this.x("Keep existing:")} ${t.recurrence}`]);
			let o = this.personChecks("person_ids", t.person_ids || (this.can("manage_calendar_all") ? [] : [this.me?.id]), !this.can("manage_calendar_all"));
			if (t._detailsOnly) return E`<p class="full"><strong>${t.title}</strong><br><span class="muted">${this.s("The text and time belong to the calendar itself. Here you choose what the family sees.", "De tekst en tijd horen bij de agenda zelf. Hier kies je wat het gezin ziet.")}</span></p>${this.select("Category", "category", t.category || "other", this.calendarCategories().map((e) => [e.id, e.label]))}${o}${this.eventNotifyFields(t)}${this.shared(t)}`;
			let s = t.id ? [] : (this.data.calendar.sources || []).filter((e) => e.source_type === "ha" && e.can_create && (this.can("manage_calendar_all") || e.person_id === this.me?.id));
			return E`${s.length ? E`<div class="full">${this.select(this.s("Calendar", "Agenda"), "calendar", "", [["", "Family Organizer"], ...s.map((e) => [e.id, e.name])])}</div>` : O}${this.field("Event title", "title", t.title, "text", !0, { autofocus: !0 })}${this.contacts.length ? this.contactPicker(t) : O}${this.field("Location", "location", t.location)}${this.field("Starts on", "day", i, "date", !0)}${this.field("Ends on (inclusive for all-day)", "end_day", t.all_day && r ? L(r.slice(0, 10), -1) : r.slice(0, 10) || i, "date", !0)}${this.field("Start time", "start", t.start_time || n.slice(11, 16) || "18:00", "time", !0)}${this.field("End time", "end", t.end_time || r.slice(11, 16) || "19:00", "time", !0)}<label class="check full"><input name="all_day" type="checkbox" ?checked=${!!t.all_day} @change=${(e) => this.showNotifyFields(e)}>${this.x("All-day event (time fields are ignored)")}</label>${this.select("Category", "category", t.category || "other", this.calendarCategories().map((e) => [e.id, e.label]))}${t._occurrence || this.isHaEvent(t) && t.series ? E`<p class="muted">${this.s("Only this day changes.", "Alleen deze keer verandert.")}</p>` : this.select("Repeat", "recurrence", t.recurrence || "", a)}${o}${this.eventNotifyFields(t)}${this.textarea("Notes", "description", t.description)}${this.shared(t)}`;
		}
		if (e === "grocery") {
			let e = (this.data.groceries.lists || []).find((e) => e.id === (t.list_id || this.listId));
			return (t.list_type || e?.list_type || "groceries") === "todo" ? E`${this.field("What needs doing?", "name", t.name, "text", !0, { autofocus: !0 })}${this.select("List", "list_id", t.list_id || this.listId, (this.data.groceries.lists || []).map((e) => [e.id, e.name]))}${this.field("Deadline", "deadline", t.deadline, "date")}<label>${this.x("Assigned to")}<select name="assignee_id"><option value="">${this.x("Anyone")}</option>${this.peopleOptions(t.assignee_id)}</select></label>${this.textarea("Notes", "notes", t.notes)}${this.shared(t)}` : E`${this.field("Item name", "name", t.name, "text", !0, { autofocus: !0 })}${this.field("Quantity", "quantity", t.quantity ?? 1, "number", !0, {
				min: .001,
				step: "any"
			})}${this.select(this.s("Aisle", "Schap"), "aisle", t.aisle || "", [["", t.name ? `${this.s("Automatic", "Automatisch")} (${Wi(Gi({ name: t.name }, this.data.groceries.aisle_memory || {}), this.languageCode === "nl")})` : this.s("Automatic", "Automatisch")], ...Vi.map((e) => [e, Wi(e, this.languageCode === "nl")])])}`;
		}
		if (e === "list") {
			let e = (e) => e === "todo" ? this.s("To-Do", "Taken") : e === "shopping" ? this.s("Winkelen", "Winkelen") : this.s("Boodschappen", "Boodschappen");
			return E`${this.field("List name", "name", t.name, "text", !0, { autofocus: !0 })}${t.id ? O : this.select("Type", "list_type", t.list_type || "groceries", [
				"todo",
				"shopping",
				"groceries"
			].map((t) => [t, e(t)]))}${(t.list_type || "groceries") === "todo" ? O : E`${this.field("Default store", "store", t.store)}<label class="check full"><input name="offers" type="checkbox" ?checked=${!!t.offers}>${this.s("Show supermarket offers on this list", "Toon aanbiedingen van supermarkten op deze lijst")}</label>`}${this.shared(t)}`;
		}
		if (e === "recipe-import") return E`${this.field("Recipe page URL", "url", t.url, "url", !0, {
			autofocus: !0,
			placeholder: "https://â€¦"
		})}<p class="muted full">${this.x("We read the recipe details most cooking sites publish, then let you review before saving.")}</p>`;
		if (e === "meal") {
			let e = this.data.recipes.items || [], n = e.find((e) => e.id === t.recipe_id), r = this.mealTitleQuery || n?.title || t.title || "", i = r.trim() ? e.filter((e) => e.title.toLowerCase().includes(r.trim().toLowerCase())).slice(0, 8) : [];
			return E`${this.field("Date", "day", t.day || this.selectedDay, "date", !0)}${this.select("Meal slot", "slot", t.slot || t.meal || (this.settingsData.meal_slots || ["dinner"])[0], (this.settingsData.meal_slots || [
				"breakfast",
				"lunch",
				"dinner"
			]).map((e) => [e, e]))}<div class="form-field full meal-title-field"><label for="editor-title">${this.x("Meal or recipe name")}</label><input id="editor-title" name="title" type="text" .value=${r} required autocomplete="off" placeholder=${this.x("Type to search your recipes…")} @input=${(e) => {
				this.mealTitleQuery = e.target.value;
			}}>${i.length ? E`<ul class="meal-title-suggestions">${i.map((e) => E`<li><button type="button" @click=${(t) => {
				let n = t.currentTarget.closest(".meal-title-field")?.querySelector("input");
				n && (n.value = e.title), this.mealTitleQuery = e.title;
			}}>${e.title}</button></li>`)}</ul>` : O}</div>${this.field("Servings", "servings", t.servings || 4, "number", !0, {
				min: 1,
				step: 1
			})}`;
		}
		if (e === "reward") return E`${this.field(this.s("Prize name", "Naam van de prijs"), "name", t.name, "text", !0, { autofocus: !0 })}${this.field(this.s("Cost (coins)", "Kosten (muntjes)"), "coins", t.coins ?? 1, "number", !0, {
			min: 1,
			step: 1
		})}${this.field(this.s("Image URL (optional)", "Afbeeldings-URL (optioneel)"), "image", typeof t.image == "string" && !t.image.startsWith("data:") ? t.image : "", "url")}
      <label class="full">${this.s("Upload image", "Afbeelding uploaden")}<input name="reward_image_upload" type="file" accept="image/*" @change=${(e) => void this.pickRewardImage(e)}></label>
      ${t.image ? E`<div class="chore-image-preview full"><img src=${t.image} alt="" loading="lazy"><button type="button" class="subtle" @click=${() => this.clearRewardImage()}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : E`<p class="muted full">${this.s("Choose an image from this device or paste an image URL.", "Kies een afbeelding van dit apparaat of plak een afbeelding-URL.")}</p>`}`;
		if (e === "chore") return E`${this.field("Chore title", "title", t.title, "text", !0, { autofocus: !0 })}${this.field("Points", "points", t.points ?? 5, "number", !0, {
			min: 0,
			step: 1
		})}${this.field("Icon (MDI name)", "icon", t.icon || "mdi:check-circle-outline")}${this.field("Icon image URL (optional)", "chore_image", t.chore_image, "url")}
      <label class="full">${this.s("Upload icon image", "Upload icoonafbeelding")}<input name="chore_image_upload" type="file" accept="image/*" @change=${(e) => void this.pickChoreImage(e)}></label>
      ${t.chore_image ? E`<div class="chore-image-preview full"><img src=${t.chore_image} alt="" loading="lazy"><button type="button" class="subtle" @click=${() => this.clearChoreImage()}>${this.s("Remove image", "Afbeelding verwijderen")}</button></div>` : E`<p class="muted full">${this.s("Choose an image from this device or paste an image URL.", "Kies een afbeelding van dit apparaat of plak een afbeelding-URL.")}</p>`}
      <label class="check full"><input name="is_free" type="checkbox" ?checked=${!!t.is_free}>${this.s("Free to pick up by anyone", "Vrij, door iedereen op te pakken")}</label>
      ${this.select("Schedule", "schedule", t.schedule || "once", [
			["once", "One time"],
			["daily", "Daily"],
			["weekly", "Weekly"],
			["monthly", "Monthly"],
			["custom", "Custom interval"],
			...t.schedule?.startsWith("weekly:") ? [[t.schedule, "Keep existing weekdays"]] : []
		])}
      ${t.is_free ? O : this.personChecks("assignee_ids", t.assignee_ids || (t.assignee_id ? [t.assignee_id] : []))}
      <label class="check full"><input name="rotate" type="checkbox" ?checked=${!!t.rotate}>${this.x("Rotate between assignees after each completion")}</label>
      ${t.is_free ? O : E`${(() => {
			let e = t.assignee_ids || (t.assignee_id ? [t.assignee_id] : []), n = e.length ? e[(Number(t.rotation_index) || 0) % e.length] || e[0] : this.me?.id || "";
			return E`<label class="full">${this.s("Starts with", "Begint bij")}<select name="rotation_start_person_id"><option value="">${this.s("Choose a family member", "Kies een familielid")}</option>${this.people.map((e) => E`<option value=${e.id} ?selected=${e.id === n}>${e.name}</option>`)}</select></label>`;
		})()}`}
      <fieldset class="full"><legend>${this.s("Weekdays (weekly, optional)", "Weekdagen (wekelijks, optioneel)")}</legend><div class="checkbox-group">${Array.from({ length: 7 }, (e, n) => E`<label class="check"><input name="weekdays" type="checkbox" value=${n} ?checked=${(t.weekdays || []).includes(n)}>${this.date(L("2026-06-01", n), { weekday: "long" })}</label>`)}</div></fieldset>
      <p class="muted full">${this.s("No day chosen? Then the task is available until someone checks it off. A weekly task returns 7 days later, a monthly task a month later, and a daily task the next day.", "Geen dag gekozen? Dan is het taakje beschikbaar tot iemand het afvinkt. Wekelijks komt het na 7 dagen terug, maandelijks na een maand en dagelijks de volgende dag.")}</p>${this.field(this.s("Day of month (monthly, optional)", "Dag van de maand (maandelijks, optioneel)"), "month_day", t.month_day || "", "number", !1, {
			min: 1,
			max: 31
		})}${this.field("Every N days (custom)", "interval_days", t.interval_days || 2, "number", !0, {
			min: 1,
			max: 365
		})}
      ${this.select("Time of day (routine)", "daypart", t.daypart || "custom", [
			["morning", this.s("Morning (07:00–11:59)", "Ochtend (07:00–11:59)")],
			["afternoon", this.s("Afternoon (12:00–17:59)", "Middag (12:00–17:59)")],
			["evening", this.s("Evening (18:00–23:59)", "Avond (18:00–23:59)")],
			["custom", this.s("Custom", "Aangepast")]
		])}
      ${this.field(t.is_free ? this.s("Expires on (free task)", "Vervalt op (vrij taakje)") : this.s("Due date (one time)", "Vervaldatum (eenmalig)"), t.is_free ? "expires_at" : "due_date", (t.is_free ? t.expires_at : t.due_date) || this.selectedDay, "date")}
      ${this.field("Due time", "due_time", t.due_time, "time")}
      ${this.notifyFields(!!t.alarm_enabled, t, "chore", E`${this.field(this.s("Time (on days this is planned)", "Tijd (op dagen dat dit gepland staat)"), "alarm_time", Tt(t, this.settingsData.chore_dayparts || bt), "time", !0)}${t.is_free ? E`<fieldset class="full"><legend>${this.s("Who? (no one chosen: the family device)", "Wie? (niemand gekozen: het gezinsapparaat)")}</legend><div class="checkbox-group">${this.people.map((e) => E`<label class="check"><input name="alarm_person_ids" type="checkbox" value=${e.id} ?checked=${(t.alarm_person_ids || []).includes(e.id)}>${this.avatar(e.id)}${e.name}</label>`)}</div></fieldset>` : O}`)}
      ${this.select(this.s("NFC tag: scan it to check off", "NFC-tag: scannen vinkt af"), "tag_id", t.tag_id || "", [
			["", this.s("No tag", "Geen tag")],
			...(this.tags || []).map((e) => [e.id, e.name]),
			...t.tag_id && !(this.tags || []).some((e) => e.id === t.tag_id) ? [[t.tag_id, t.tag_id]] : []
		])}
      <p class="muted">${this.s("Add a tag in Home Assistant first: Settings → Tags.", "Voeg een tag eerst toe in Home Assistant: Instellingen → Tags.")}</p>
      <label class="check full"><input name="retry_allowed" type="checkbox" ?checked=${!!t.retry_allowed}>${this.s("Allow a retry window after the deadline", "Herkansing toegestaan na de deadline")}</label>
      <label class="check full"><input name="continuous" type="checkbox" ?checked=${!!t.continuous}>${this.s("Continuous task (available again 20 seconds after completion)", "Voortdurende taak (na 20 seconden weer beschikbaar)")}</label>
      ${this.field(this.s("Retry window (minutes)", "Herkansingsvenster (minuten)"), "retry_minutes", t.retry_minutes || 60, "number", !0, {
			min: 1,
			step: 1
		})}
      ${this.textarea("Description", "description", t.description)}${this.shared(t)}`;
		if (e === "points") return E`<label>${this.x("Family member")}<select name="person_id">${this.peopleOptions()}</select></label>${this.field("Points (negative to subtract)", "points", "", "number", !0, { step: 1 })}${this.field("Reason", "note", "", "text", !0)}`;
		if (e === "recipe") return E`${this.field("Recipe title", "title", t.title, "text", !0, { autofocus: !0 })}${this.field("Tags (comma separated)", "tags", (t.tags || []).join(", "))}${this.field("Base servings", "servings", t.servings || 4, "number", !0, {
			min: 1,
			step: 1
		})}${this.field("Prep time (minutes)", "prep_time", t.prep_time || 0, "number", !0, {
			min: 0,
			step: 1
		})}${this.field("Cook time (minutes)", "cook_time", t.cook_time || 0, "number", !0, {
			min: 0,
			step: 1
		})}${this.recipeImageFields(t)}<fieldset class="full"><legend>${this.x("Categories")}</legend><div class="checkbox-group">${(this.data.recipes.categories || []).map((e) => E`<label class="check"><input name="category_ids" type="checkbox" value=${e.id} ?checked=${(t.category_ids || []).includes(e.id)}>${this.categoryPath(e)}</label>`)}</div></fieldset><fieldset class="full ingredient-editor"><legend>${this.x("Ingredients")}</legend>${this.ingredientDraft.map((e, t) => E`<div class="ingredient-edit-row"><label>${this.x("Quantity")}<input type="number" min="0" step="any" required .value=${String(e.amount ?? 1)} @input=${(t) => e.amount = t.target.value}></label><label>${this.x("Unit")}<input type="text" .value=${String(e.unit || "")} @input=${(t) => e.unit = t.target.value}></label><label>${this.x("Name")}<input type="text" required .value=${String(e.name || "")} @input=${(t) => e.name = t.target.value}></label><button type="button" class="icon-button" aria-label=${`${this.x("Remove")} ${e.name || t + 1}`} @click=${() => {
			this.ingredientDraft.splice(t, 1), this.requestUpdate();
		}}>×</button></div>`)}<button type="button" @click=${() => {
			this.ingredientDraft.push({
				amount: 1,
				unit: "",
				name: ""
			}), this.requestUpdate();
		}}>+ ${this.s("Add ingredient", "Ingrediënt toevoegen")}</button></fieldset>${this.textarea("Method (one step per line)", "steps", (t.steps || t.instructions || []).join("\n"))}${this.shared(t)}`;
		if (e === "category") {
			let e = (e) => {
				let n = /* @__PURE__ */ new Set(), r = e;
				for (; r;) {
					if (r.id === t.id || n.has(r.id)) return !0;
					n.add(r.id), r = (this.data.recipes.categories || []).find((e) => e.id === r.parent_id);
				}
				return !1;
			};
			return E`${this.field("Category name", "name", t.name, "text", !0, { autofocus: !0 })}${this.select("Parent category", "parent_id", t.parent_id || "", [["", "Root category"], ...(this.data.recipes.categories || []).filter((t) => !e(t)).map((e) => [e.id, this.categoryPath(e)])])}`;
		}
		return e === "calendar-category" ? E`${this.field("Category name", "name", t.name, "text", !0, { autofocus: !0 })}${this.field("Icon (emoji)", "icon", t.icon || "🗒")}<label>${this.x("Color")}<input name="color" type="color" .value=${t.color || "#64748b"}></label>` : e === "calendar-source" ? E`${this.field("Calendar name", "name", t.name, "text", !0, { autofocus: !0 })}<label>${this.x("Color")}<input name="color" type="color" .value=${t.color || "#64748b"}></label><p class="muted full">${this.s("The URL and credentials stay in the Home Assistant integration settings.", "De URL en inloggegevens blijven in de Home Assistant-integratie-instellingen.")}</p>` : e === "contact" ? E`${this.field("Name", "name", t.name, "text", !0, { autofocus: !0 })}${this.field(this.s("Address", "Adres"), "address", t.address, "text", !1, { placeholder: this.s("Street 1, City", "Straat 1, Plaats") })}${this.field(this.s("Phone (optional)", "Telefoon (optioneel)"), "phone", t.phone, "tel")}${this.field(this.s("Birthday (optional)", "Verjaardag (optioneel)"), "birthday", t.birthday, "date")}${this.field(this.s("Fixed travel time in minutes (optional)", "Vaste reistijd in minuten (optioneel)"), "travel_minutes", t.travel_minutes ?? "", "number", !1, {
			min: 0,
			max: 1440
		})}<p class="muted full">${this.s("Useful if you cycle or walk there. Leave it empty to look up the driving time.", "Handig als je er fietst of loopt. Laat leeg om de rijtijd met de auto te laten opzoeken.")}</p>${this.textarea("Notes", "notes", t.notes)}` : e === "person" ? E`${this.haUserPicker(t)}${this.field("Name", "name", t.name, "text", !0, { autofocus: !0 })}${this.field("Family color", "color", this.color(t.color), "color")}${this.field("Home Assistant user ID", "user_id", t.user_id || t.ha_user_id)}
      ${this.field("Profile picture URL", "profile_picture", t.profile_picture || t.avatar_url, "url")}${this.field("Birthday", "birthday", t.birthday, "date")}
      ${this.select("Role preset", "role", t.role || "child", [["parent", "Parent (all rights)"], ["child", "Child (limited rights)"]])}
      ${t.role === "parent" ? E`${this.field("PIN code (4-8 digits)", "pin", "", "password", !t.id, {
			inputmode: "numeric",
			minlength: 4,
			maxlength: 8,
			pattern: "[0-9]*",
			placeholder: t.has_pin ? "Enter new PIN to change" : "Set a PIN"
		})}
      ${t.id && t.has_pin ? E`<label class="check full"><input name="clear_pin" type="checkbox">${this.x("Remove existing PIN for this family member")}</label>` : O}` : O}
      <p class="muted full">${this.x("The user ID links this person’s Home Assistant account. Permission overrides take priority over their role preset.")}</p>
      <fieldset class="full permissions"><legend>${this.x("Permission overrides")}</legend>${Qi.map((e) => this.select(this.x(e.replaceAll("_", " ")), e, typeof t.permissions?.[e] == "boolean" ? t.permissions[e] ? "allow" : "deny" : "default", [
			["default", "Use role preset"],
			["allow", "Allow"],
			["deny", "Deny"]
		]))}</fieldset>` : e === "notifications" ? this.notificationFields(t) : e === "ha-calendars" ? this.haCalendarFields() : e === "scan" ? this.scanFields() : e === "offers" ? this.offerFields() : e === "photo-frame" ? this.folderFields() : e === "ai" ? this.aiEntities ? this.aiEntities.length ? E`${this.select(this.s("AI that reads photos", "AI die foto’s leest"), "ai_task_entity", t.ai_task_entity || "", [["", this.s("Default of Home Assistant", "Standaard van Home Assistant")], ...this.aiEntities.map((e) => [e.id, e.name])])}<p class="muted full">${this.s("With a local Ollama model the photo stays in your house. With a cloud AI, such as Google or OpenAI, the photo is sent to that company.", "Met een lokaal Ollama-model blijft de foto in huis. Met een cloud-AI, zoals Google of OpenAI, gaat de foto naar dat bedrijf.")}</p>` : E`<p class="full">${this.s("No suitable AI found. For a local AI, install Ollama with a model that can look at images. Then add the Ollama integration in Home Assistant and create an AI task in it.", "Geen geschikte AI gevonden. Voor een lokale AI installeer je Ollama met een model dat afbeeldingen kan bekijken. Voeg daarna in Home Assistant de integratie Ollama toe en maak daarin een AI-taak aan.")}</p>` : E`<p class="muted full" role="status">…</p>` : e === "week-groceries" ? this.weekGroceryFields(t) : e === "staples" ? this.stapleFields(t) : e === "preferences" ? E`${this.select("Appearance default", "theme", Oi(t.theme), [
			["auto", "Follow Home Assistant"],
			["light", "Light"],
			["dark", "Dark"]
		])}
      ${this.select(this.s("Color theme default", "Standaard kleurthema"), "palette", ki(t.palette), Ci.map((e) => [e.id, this.s(e.en, e.nl)]))}
      ${this.select(this.s("Menu default", "Standaard plek van het menu"), "layout", Ai(t.layout, t.overview_position), Ti.map((e) => [e.id, this.s(e.en, e.nl)]))}
      ${this.select(this.s("Day agenda next to the calendar", "Dagagenda naast de agenda"), "overview_position", t.overview_position || "right", [
			["left", this.s("Left", "Links")],
			["right", this.s("Right", "Rechts")],
			["bottom", this.s("Bottom", "Onderin")],
			["hidden", this.s("Off", "Uit")]
		])}
      <label class="check full"><input name="overview_collapsed" type="checkbox" ?checked=${!!t.overview_collapsed}>${this.x("Collapse day overview by default")}</label>
      <label class="check full"><input name="show_calendar_day_view" type="checkbox" ?checked=${t.show_calendar_day_view !== !1}>${this.s("Show day view option in Calendar", "Toon dagweergave-optie in agenda")}</label>
      <label class="check full"><input name="show_calendar_week_view" type="checkbox" ?checked=${t.show_calendar_week_view !== !1}>${this.s("Show week view option in Calendar", "Toon weekweergave-optie in agenda")}</label>
      <label class="check full"><input name="show_calendar_export" type="checkbox" ?checked=${t.show_calendar_export !== !1}>${this.s("Show Export .ics button", "Toon Exporteer .ics-knop")}</label>
      ${this.select("Week starts", "week_start", t.week_start || (this.firstDay === 0 ? "sunday" : "monday"), [["monday", "Monday"], ["sunday", "Sunday"]])}
      ${this.select("Time format", "time_format", t.time_format || "24", [["24", "24 hour"], ["12", "12 hour"]])}
      ${this.select(this.s("Recipe units", "Eenheden voor recepten"), "recipe_unit_system", t.recipe_unit_system || "metric", [["metric", this.s("Metric (g, ml)", "Metrisch (g, ml)")], ["imperial", "Imperial (oz, fl oz)"]])}
      ${this.select("List view days", "calendar_list_mode", t.calendar_list_mode || "planned", [["planned", "Only days with planned events"], ["all", "Every day (also empty days)"]])}
      ${this.select("Default calendar view", "default_calendar_view", this.normalizedCalendarView(t.default_calendar_view || "list", t), this.availableCalendarViews(t))}
      ${this.select("Grocery default", "default_grocery_list_id", t.default_grocery_list_id || this.listId, [
			["weekly", "Weekly groceries"],
			["daily", "Daily groceries"],
			["random", "Random list"],
			...(this.data.groceries.lists || []).map((e) => [e.id, e.name])
		])}
      <fieldset class="full permissions"><legend>${this.x("Meal slots")}</legend>${[
			"breakfast",
			"lunch",
			"dinner"
		].map((e) => E`<label class="check"><input name="meal_slots" type="checkbox" value=${e} ?checked=${(t.meal_slots || [
			"breakfast",
			"lunch",
			"dinner"
		]).includes(e)}>${this.x(e[0].toUpperCase() + e.slice(1))}</label>`)}</fieldset>
      ${this.field("Stores (comma separated)", "stores", (t.stores || []).join(", "))}
      ${this.select("Competition default", "competition_default", t.competition_default || "week", [["week", "Weekly"], ["month", "Monthly"]])}
      ${this.select("Language", "language", t.language || this.locale, [["en", "English"], ["nl", "Nederlands"]])}
      ${this.field("Calendar sync interval (minutes)", "sync_interval", t.sync_interval || 30, "number", !0, {
			min: 5,
			max: 1440,
			step: 1
		})}
      <fieldset class="full permissions"><legend>${this.s("Task completion sound", "Geluid bij taak afronden")}</legend>
        <label class="check full"><input name="chore_completion_sound_enabled" type="checkbox" ?checked=${t.chore_completion_sound_enabled !== !1}>${this.s("Play applause/cheering when a task is completed", "Speel applaus/gejuich af als een taak is afgerond")}</label>
        <input name="chore_completion_sound_data" type="hidden" .value=${t.chore_completion_sound_data || ""}>
        <label class="full">${this.s("Upload custom short MP3 sound", "Upload eigen kort MP3-geluid")}<input name="completion_sound_upload" type="file" accept=".mp3,audio/mpeg" @change=${(e) => void this.pickCompletionSound(e)}></label>
        ${t.chore_completion_sound_data ? E`<div class="completion-sound-preview full"><audio controls preload="none" src=${t.chore_completion_sound_data}></audio><button type="button" class="subtle" @click=${() => this.clearCompletionSound()}>${this.s("Remove sound", "Geluid verwijderen")}</button></div>` : E`<p class="muted full">${this.s("Leave empty to use built-in applause and cheering.", "Leeg laten om ingebouwd applaus en gejuich te gebruiken.")}</p>`}
      </fieldset>
      <fieldset class="full permissions"><legend>${this.s("Tasks & Routines dayparts", "Taakjes & Routines dagdelen")}</legend>
        <label>${this.s("Morning start", "Ochtend begin")}<input name="daypart_morning_start" type="time" .value=${this.settingsData.chore_dayparts?.morning?.start || "07:00"}></label>
        <label>${this.s("Morning end", "Ochtend einde")}<input name="daypart_morning_end" type="time" .value=${this.settingsData.chore_dayparts?.morning?.end || "11:59"}></label>
        <label>${this.s("Afternoon start", "Middag begin")}<input name="daypart_afternoon_start" type="time" .value=${this.settingsData.chore_dayparts?.afternoon?.start || "12:00"}></label>
        <label>${this.s("Afternoon end", "Middag einde")}<input name="daypart_afternoon_end" type="time" .value=${this.settingsData.chore_dayparts?.afternoon?.end || "17:59"}></label>
        <label>${this.s("Evening start", "Avond begin")}<input name="daypart_evening_start" type="time" .value=${this.settingsData.chore_dayparts?.evening?.start || "18:00"}></label>
        <label>${this.s("Evening end", "Avond einde")}<input name="daypart_evening_end" type="time" .value=${this.settingsData.chore_dayparts?.evening?.end || "23:59"}></label>
      </fieldset>` : O;
	}
	static {
		this.styles = [
			qi,
			Li,
			Ri,
			Yn
		];
	}
};
H([N()], $.prototype, "page", void 0), H([N()], $.prototype, "data", void 0), H([N()], $.prototype, "selectedDay", void 0), H([N()], $.prototype, "calendarView", void 0), H([N()], $.prototype, "personFilter", void 0), H([N()], $.prototype, "listId", void 0), H([N()], $.prototype, "groceryAssignee", void 0), H([N()], $.prototype, "groupAisles", void 0), H([N()], $.prototype, "idleMinutes", void 0), H([N()], $.prototype, "haCalendars", void 0), H([N()], $.prototype, "contactQuery", void 0), H([N()], $.prototype, "travelResult", void 0), H([N()], $.prototype, "scanned", void 0), H([N()], $.prototype, "scanning", void 0), H([N()], $.prototype, "aiEntities", void 0), H([N()], $.prototype, "offers", void 0), H([N()], $.prototype, "offerStores", void 0), H([N()], $.prototype, "restock", void 0), H([N()], $.prototype, "folder", void 0), H([N()], $.prototype, "frame", void 0), H([N()], $.prototype, "framePhotos", void 0), H([N()], $.prototype, "tags", void 0), H([N()], $.prototype, "mealWeek", void 0), H([N()], $.prototype, "scorePeriod", void 0), H([N()], $.prototype, "recipeSearch", void 0), H([N()], $.prototype, "recipeCategory", void 0), H([N()], $.prototype, "recipeId", void 0), H([N()], $.prototype, "recipeBook", void 0), H([N()], $.prototype, "recipeFromBook", void 0), H([N()], $.prototype, "bookPage", void 0), H([N()], $.prototype, "bookSingle", void 0), H([N()], $.prototype, "servings", void 0), H([N()], $.prototype, "selectedIngredients", void 0), H([N()], $.prototype, "routes", void 0), H([N()], $.prototype, "look", void 0), H([N()], $.prototype, "sweetHome", void 0), H([N()], $.prototype, "error", void 0), H([N()], $.prototype, "calendarOverlay", void 0), H([N()], $.prototype, "hiddenCalendarSources", void 0), H([N()], $.prototype, "hiddenCalendarCategories", void 0), H([N()], $.prototype, "notice", void 0), H([N()], $.prototype, "pinPersonId", void 0), H([N()], $.prototype, "todayPersonId", void 0), H([N()], $.prototype, "settingsPinPersonId", void 0), H([N()], $.prototype, "settingsUnlocked", void 0), H([N()], $.prototype, "pinCapabilites", void 0), H([N()], $.prototype, "loading", void 0), H([N()], $.prototype, "saving", void 0), H([N()], $.prototype, "editor", void 0), H([N()], $.prototype, "mealTitleQuery", void 0), H([N()], $.prototype, "haUsers", void 0), H([N()], $.prototype, "notifyDevices", void 0), H([N()], $.prototype, "calendarSearch", void 0), H([N()], $.prototype, "celebrate", void 0), H([N()], $.prototype, "coinCelebration", void 0), H([N()], $.prototype, "choresManageOpen", void 0), H([N()], $.prototype, "choresManageUnlocked", void 0), H([N()], $.prototype, "choresPinPersonId", void 0), H([N()], $.prototype, "treasuryManageOpen", void 0), H([N()], $.prototype, "treasuryManageUnlocked", void 0), H([N()], $.prototype, "treasuryPersonId", void 0), H([N()], $.prototype, "pendingFreeCompletion", void 0), H([N()], $.prototype, "pointsCelebration", void 0), H([N()], $.prototype, "homeHouse", void 0), H([N()], $.prototype, "babycam", void 0), customElements.get("family-organizer-panel") || customElements.define("family-organizer-panel", $);
var sa = class extends HTMLElement {
	setConfig(e) {
		this._panel || (this._panel = document.createElement("family-organizer-panel"), this._panel.style.display = "block", this._panel.style.minHeight = "100vh", this.appendChild(this._panel), this._hass && (this._panel.hass = this._hass));
	}
	set hass(e) {
		this._hass = e, this._panel && (this._panel.hass = e);
	}
	getCardSize() {
		return 12;
	}
};
customElements.get("family-organizer-card") || customElements.define("family-organizer-card", sa), ci(), Si();
var ca = window.customCards ??= [];
ca.some((e) => e.type === "family-organizer-card") || ca.push({
	type: "family-organizer-card",
	name: "Family Organizer",
	description: "Full Family Organizer experience as a dashboard card."
});
//#endregion
export { sa as FamilyOrganizerCard, $ as FamilyOrganizerPanel };

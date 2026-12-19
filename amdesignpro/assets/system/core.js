/* AMDesignPro · plain browser scripts, no build step. */
(() => {
  'use strict'
  const digits = new Intl.NumberFormat('fa-IR')
  const reduced = host => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !!host.closest('[data-still="true"]')
  let uid = 0
  function define(name, template, init) {
    class Widget extends HTMLElement {
      connectedCallback() {
        if (this.life) return
        this.life = new AbortController()
        const {signal} = this.life
        const on = (node,type,fn) => node.addEventListener(type,fn,{signal})
        const emit = (type,detail) => this.dispatchEvent(new CustomEvent('am-'+type,
          {detail,bubbles:true,composed:true}))
        this.classList.add('amd')
        // Only static library-owned markup goes through the HTML parser.
        this.innerHTML = template.replaceAll('__id__','amd-'+(++uid))
        const $ = selector => this.querySelector(selector)
        const animate = (node,frames,duration=260) => {
          if (reduced(this) || !node.animate) return
          node.getAnimations().forEach(a=>a.cancel())
          return node.animate(frames,{duration,easing:'cubic-bezier(.2,.85,.22,1)'})
        }
        init({host:this,$,on,emit,signal,animate})
        for(const button of this.querySelectorAll('button:not([type])'))button.type='button'
      }
      disconnectedCallback() {
        this.life?.abort()
        this.life = null
      }
    }
    customElements.define('am-'+name,Widget)
  }
  window.AMDesignPro = Object.freeze({define,reduced,number:n=>digits.format(n)})
})()

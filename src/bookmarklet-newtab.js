/**
 * Bookmarklet: Search Engine Switcher (New Tab Version)
 * 
 * This bookmarklet extracts the search query from the current page
 * and opens an alternative search engine in a new tab with the same query.
 * 
 * Usage: Install as a bookmark and click on any search results page.
 */

(function() {
  'use strict';
  
  // Search engine configurations
  const engines = {
    'google': {
      name: 'Google',
      url: 'https://www.google.com/search?q=',
      param: 'q'
    },
    'duckduckgo': {
      name: 'DuckDuckGo',
      url: 'https://duckduckgo.com/?q=',
      param: 'q'
    },
    'bing': {
      name: 'Bing',
      url: 'https://www.bing.com/search?q=',
      param: 'q'
    },
    'brave': {
      name: 'Brave Search',
      url: 'https://search.brave.com/search?q=',
      param: 'q'
    },
    'startpage': {
      name: 'Startpage',
      url: 'https://www.startpage.com/sp/search?query=',
      param: 'query'
    }
  };
  
  // Detect current search engine
  function detectEngine() {
    const hostname = window.location.hostname.toLowerCase();
    if (hostname.includes('google')) return 'google';
    if (hostname.includes('duckduckgo')) return 'duckduckgo';
    if (hostname.includes('bing')) return 'bing';
    if (hostname.includes('brave.com')) return 'brave';
    if (hostname.includes('startpage')) return 'startpage';
    return null;
  }
  
  // Extract query from URL parameters
  function extractQueryFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    // Common parameter names used by different search engines
    const paramNames = ['q', 'query', 'p', 'text', 'wd'];
    
    for (const param of paramNames) {
      const value = urlParams.get(param);
      if (value) {
        return decodeURIComponent(value);
      }
    }
    return null;
  }
  
  // Extract query from search input box
  function extractQueryFromInput() {
    // Common selectors for search input boxes
    const selectors = [
      'input[name="q"]',
      'input[name="query"]',
      'input[name="p"]',
      'input[type="search"]',
      'input[aria-label*="Search"]',
      'input[placeholder*="Search"]',
      '#search input',
      '.search input',
      'form[role="search"] input'
    ];
    
    for (const selector of selectors) {
      const input = document.querySelector(selector);
      if (input && input.value) {
        return input.value.trim();
      }
    }
    return null;
  }
  
  // Get the search query
  function getQuery() {
    // Try URL parameters first
    let query = extractQueryFromURL();
    if (query) return query;
    
    // Fallback to input box
    query = extractQueryFromInput();
    if (query) return query;
    
    return null;
  }
  
  // Show selection menu
  function showMenu(currentEngine, query) {
    const current = engines[currentEngine];
    const options = Object.keys(engines)
      .filter(key => key !== currentEngine)
      .map(key => engines[key]);
    
    if (options.length === 0) {
      alert('No alternative search engines available.');
      return;
    }
    
    // Create menu HTML (use data attributes instead of onclick for better browser compatibility)
    let menuHTML = '<div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:#fff;border:2px solid #333;border-radius:8px;padding:20px;z-index:10000;box-shadow:0 4px 20px rgba(0,0,0,0.3);font-family:Arial,sans-serif;min-width:300px;">';
    menuHTML += '<h3 style="margin:0 0 15px 0;font-size:18px;">在新标签页打开搜索引擎</h3>';
    menuHTML += '<p style="margin:0 0 15px 0;color:#666;font-size:14px;">当前: ' + (current ? current.name : '未知') + '</p>';
    menuHTML += '<p style="margin:0 0 15px 0;color:#666;font-size:12px;">查询: ' + (query || '未找到') + '</p>';
    menuHTML += '<div style="display:flex;flex-direction:column;gap:8px;">';
    
    options.forEach((engine, index) => {
      menuHTML += '<button data-index="' + index + '" class="__bookmarklet-btn" style="padding:10px;background:#4285f4;color:#fff;border:none;border-radius:4px;cursor:pointer;font-size:14px;text-align:left;">' + engine.name + '</button>';
    });
    
    menuHTML += '<button class="__bookmarklet-cancel" style="padding:10px;background:#ccc;color:#333;border:none;border-radius:4px;cursor:pointer;font-size:14px;margin-top:8px;">取消</button>';
    menuHTML += '</div></div>';
    
    // Create overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);z-index:9999;';
    overlay.id = '__bookmarkletOverlay';
    
    const menu = document.createElement('div');
    menu.innerHTML = menuHTML;
    menu.id = '__bookmarkletMenu';
    
    // Store options for selection
    window.__bookmarkletOptions = options;
    window.__bookmarkletQuery = query;
    
    // Selection handler
    window.__bookmarkletSelect = function(index) {
      const selectedEngine = window.__bookmarkletOptions[index];
      const query = window.__bookmarkletQuery;
      
      if (!query) {
        alert('无法提取搜索查询。');
        cleanup();
        return;
      }
      
      // Encode query properly
      const encodedQuery = encodeURIComponent(query);
      const targetURL = selectedEngine.url + encodedQuery;
      
      // Open in new tab (use direct user interaction via addEventListener)
      const newWindow = window.open(targetURL, '_blank');
      if (!newWindow) {
        alert('浏览器阻止了新标签页打开。请检查浏览器的弹窗阻止设置。');
      }
      
      cleanup();
    };
    
    // Cancel handler
    window.__bookmarkletCancel = function() {
      cleanup();
    };
    
    // Cleanup function
    function cleanup() {
      const overlay = document.getElementById('__bookmarkletOverlay');
      const menu = document.getElementById('__bookmarkletMenu');
      if (overlay) overlay.remove();
      if (menu) menu.remove();
      delete window.__bookmarkletSelect;
      delete window.__bookmarkletCancel;
      delete window.__bookmarkletOptions;
      delete window.__bookmarkletQuery;
    }
    
    // Add to page
    document.body.appendChild(overlay);
    document.body.appendChild(menu);
    
    // Attach event listeners using addEventListener (ensures direct user interaction)
    const buttons = menu.querySelectorAll('.__bookmarklet-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        const index = parseInt(btn.getAttribute('data-index'), 10);
        window.__bookmarkletSelect(index);
      });
    });
    
    const cancelBtn = menu.querySelector('.__bookmarklet-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        window.__bookmarkletCancel();
      });
    }
    
    // Close on overlay click
    overlay.addEventListener('click', cleanup);
  }
  
  // Main execution
  const currentEngine = detectEngine();
  const query = getQuery();
  
  if (!query) {
    alert('无法在当前页面找到搜索查询。请确保您在搜索结果页面上。');
    return;
  }
  
  if (!currentEngine) {
    alert('无法识别当前搜索引擎。查询: ' + query);
    // Still allow selection
    showMenu(null, query);
    return;
  }
  
  showMenu(currentEngine, query);
})();

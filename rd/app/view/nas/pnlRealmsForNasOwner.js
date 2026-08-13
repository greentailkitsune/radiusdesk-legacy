Ext.define('Rd.view.nas.pnlRealmsForNasOwner', {
    extend  : 'Ext.panel.Panel',
    alias   : 'widget.pnlRealmsForNasOwner',
    border  : false,
    nas_id  : null,
    url     : null,
    layout  : 'fit',
    tbar    : [
        {xtype: 'checkboxfield',boxLabel  : i18n('sMake_available_to_any_realm'), cls : 'lblRd',itemId: 'chkAvailForAll'},
        { xtype: 'tbseparator' },
        {xtype: 'checkboxfield',boxLabel  : i18n('sMake_available_to_sub_providers'), cls : 'lblRd',
            itemId      : 'chkAvailSub',
            name        : 'available_to_siblings',
            inputValue  : true
        },
        { xtype: 'tbseparator' },
        { xtype: 'button',  iconCls: 'b-save',  glyph: Rd.config.icnYes,   scale: 'large', itemId: 'save',    text:       i18n('sSave')}
    ],
    initComponent: function(){
        var me      = this;
        var grid    = Ext.create('Rd.view.nas.gridRealmsForNasOwner',{realFlag: true, editFlag: true});
        me.items    = grid;
        me.callParent(arguments);
    }
});

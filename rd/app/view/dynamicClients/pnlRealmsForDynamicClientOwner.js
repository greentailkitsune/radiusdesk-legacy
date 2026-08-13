Ext.define('Rd.view.dynamicClients.pnlRealmsForDynamicClientOwner', {
    extend              : 'Ext.panel.Panel',
    alias               : 'widget.pnlRealmsForDynamicClientOwner',
    border              : false,
    dynamic_client_id   : null,
    record              : null,
    layout              : 'fit',
    tbar                : [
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
        var grid    = Ext.create('Rd.view.dynamicClients.gridRealmsForDynamicClientOwner',{realFlag: true, editFlag: true});    
        //Set the grid up to display the correct things
        //Configure the settings for the realms
        grid.getStore().getProxy().setExtraParam('dynamic_client_id',me.dynamic_client_id);
        grid.getStore().getProxy().setExtraParam('owner_id',me.record.get('user_id'));

        me.items    = grid;
        me.callParent(arguments);

        //Reflect the current availability settings on the checkboxes
        var chkAvailAll = me.down('#chkAvailForAll');
        var chkAvailSub = me.down('#chkAvailSub');
        var a_to_s      = !!me.record.get('available_to_siblings');
        grid.getStore().getProxy().setExtraParam('available_to_siblings',a_to_s);
        chkAvailSub.setValue(a_to_s);
        if(Ext.isEmpty(me.record.get('realms'))){
            chkAvailAll.setValue(true);
            grid.hide();
        }else{
            chkAvailAll.setValue(false);
            grid.show();
        }
    }
});
